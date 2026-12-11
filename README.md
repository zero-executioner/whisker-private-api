# whisker-private-api
### NOTICE: Ignore this, and use https://github.com/simplytoast1/ha-whisker-ting

An API to expose a Ting sensor's information for use Home Assistant

TODO:

- [ ] Add support for multiple sensors
- [x] Add voltage readings from device history (`GET /api/v1/Devices/{serial}/voltage`), using `qualityMetric` when the user document includes it
- [ ] Add live voltage readings on `GET /` (an experimental on-demand stream is in the troubleshooting UI; it does not change `GET /`)

## Installation

### Docker

`docker-compose.example.yml` is a complete Compose file for this fork. Copy it to `docker-compose.yml`, fill in `USER_ID` and `API_KEY`, and run the PowerShell commands below from that directory. The archived image `ghcr.io/milanmdev/whisker-private-api` does not include the troubleshooting UI, voltage fields, or debug logging. Do not point Compose at that image. The `image:` name in the example is only the local tag Compose assigns to the build.

The process listens on port **8080** inside the container. It does not read `PORT` or `TZ`. The example publishes host port **8880** (`"8880:8080"`). Home Assistant's `resource` URL and the troubleshooting page use the host port, the number on the left:

- `http://<WHISKER-PRIVATE-API-HOST-IP>:8880/`
- `http://<WHISKER-PRIVATE-API-HOST-IP>:8880/ui`

Change `8880` if you want a different host port. Leave `8080`.

#### Build without cloning

The example's build context is `https://github.com/zero-executioner/whisker-private-api.git#main`. Docker clones that URL during `docker compose up -d --build`. The Compose file can sit in any folder. You do not need a local copy of this repository.

That same file works as a Portainer stack. Paste it into the stack editor, or point the stack at this repository. Portainer builds the git URL itself. The image is `node:26-bookworm-slim` plus Yarn 1.22.22. `node:lts` is Node 26, and those official images do not include `yarn`, which made `yarn install --frozen-lockfile` exit 127 (`yarn: not found`).

Portainer's "Pull and redeploy" does not refresh a git build context. Enable the rebuild option when you update the stack, and clear the build cache if the UI offers it. Otherwise the builder can keep the old clone of `#main`. That is the same cache `docker compose build --no-cache` is for.

#### Build from a local clone

`build: .` only sees files next to the Compose file, so it works only inside a clone. Clone this repository, keep `docker-compose.yml` in the repo root, and switch the build block to the commented alternative:

```yaml
context: .
dockerfile: Dockerfile
```

#### Variables

The example passes variables inline under `environment`. A `.env` file is the other option: copy `.env.example` to `.env`, comment out the `environment` block, and uncomment `env_file`. Do not leave both active for the same names. Compose `environment` values override `env_file`, and an empty `USER_ID` in the Compose file would blank the value from `.env`.

`.env` is listed in `.dockerignore`, so a file next to the Dockerfile is not copied into the image. `env_file` injects the variables when the container starts. The process also loads a `.env` from its working directory with dotenv, and dotenv does not replace variables that are already set.

| Variable | What it does |
| --- | --- |
| `USER_ID` | Required. Numeric id from `GET /api/v1/Users/<userid>` on `api.wskr.io`. |
| `API_KEY` | Required. The `x-wl-api-key` header from that same request. |
| `DEBUG` | Optional. `true`, `1`, or `yes` logs full upstream JSON and enables `GET /debug/raw`. Empty or `false` leaves debug off. Debug does not change `GET /`. |
| `LOG_LEVEL` | Optional. `debug` is the other switch for that same debug mode. Either one turns it on. |
| `UI` | Optional. The page at `/ui` is on unless this is `false`, `0`, `no`, or `off`. Independent of `DEBUG`. |
| `SIGNALR_URL` | Optional. Overrides the experimental live-voltage hub. Leave unset to use `wss://signalr.api.wskr.io/dataHub`. No effect on `GET /`. |
| `GIT_COMMIT` | Optional text shown as the commit on `/ui`. |
| `SOURCE_COMMIT` | Same slot, used only when `GIT_COMMIT` is empty. |

The image does not include a `git` binary, so with both commit variables unset the health panel says the commit is unavailable. Voltage timestamps use the site time zone returned by Whisker, not the container clock.

#### Healthcheck, name, restart

The example sets `container_name: whisker-private-api` and `restart: always`, so the container comes back after a crash or after Docker restarts. The healthcheck requests `GET /ui/status` inside the container. That route does not call Whisker. `UI=false` makes it return 404, and Docker will then mark the container unhealthy. Remove the `healthcheck` block if you turn the UI off.

#### Run and update (PowerShell)

From the directory that contains `docker-compose.yml`:

```powershell
docker compose up -d --build
docker compose logs -f
```

`docker compose pull` does not update this service. There is no registry image for this fork.

After new commits are on `main`:

- Git URL build (no clone). A plain `--build` can reuse a cached clone and stay on the old commit.

```powershell
docker compose build --no-cache
docker compose up -d
```

- Local clone, after switching the context to `.`:

```powershell
git pull
docker compose up -d --build
```

### Manual

1. Clone this repository
2. Create a .env file with the contents in the `.env.example` file (in this repository)
3. Fill in your enviroment variables (see [Getting Environment Variables](#getting-environment-variables))
4. Run `yarn install`
5. Run `yarn start`

## Debug logging

Debug logging is off unless you opt in. With it off, nothing extra is written to the logs. Debug mode does not add or remove fields on `GET /`.

Set either of these environment variables:

- `DEBUG=true` (also accepts `1` or `yes`)
- `LOG_LEVEL=debug`

In the Compose file from [Docker](#docker), set `DEBUG` to `true` (or set `LOG_LEVEL` to `debug`) and recreate the container:

```powershell
docker compose up -d --build
docker compose logs -f
```

Each Home Assistant poll of `GET /` triggers `GET https://api.wskr.io/api/v1/Users/{USER_ID}`, then `GET https://api.wskr.io/api/v1/Devices/{serial}/voltage` for that device. In debug mode each request is logged with its method, URL, HTTP status, elapsed time, and the full pretty-printed JSON body, so every field is visible. There is no timer-based poller. The only background work is the debug reads below, and they start after `GET /` has already sent its response.

With debug on, that same poll also starts the account-scoped swagger reads in the background (every site and sensor on the user, not only the first): user conditions and roles, notifications, billing subscriptions, sites, and for each sensor the device, circuit name, install history, today's power quality and voltage (`v1` and `v2`), voltage daily summary, quality and system metrics, version, review status, fire-algorithm output, electrical and utility fire-hazard status, events, and frozen-pipe status. Each call is logged with its method, URL, HTTP status, elapsed time, and the full pretty-printed JSON body. Those reads do not delay the `GET /` response. A failure on one of them does not change the `GET /` payload. Date-range, fleet, and admin routes are not called on their own.

While debug is on, `GET /debug/raw` returns the latest captured upstream payloads (the same redacted JSON), including the user document and the voltage history response. It is `404` when debug is off, and it does not change `GET /`. The capture is filled by `GET /`, so request that first (or wait for the Home Assistant scan) if the payload list is empty.

```powershell
Invoke-RestMethod http://<WHISKER-PRIVATE-API-HOST-IP>:8880/debug/raw
```

`GET /upstream` lists every documented swagger GET. `GET /upstream/<path>` calls that GET and forwards the query string, with the configured `x-wl-api-key`. POST, PUT, PATCH, and DELETE are not proxied. Debug logging applies to these calls when the flag is on, and the route still works when the flag is off.

## Troubleshooting UI

The UI is on by default at `/ui`. It is there so you can see whether this service is returning data, or whether Home Assistant is the side that cannot use it. `DEBUG` does not have to be on. `DEBUG` still only controls console logs, `GET /debug/raw`, and the extra swagger reads. The UI reads an in-memory trace that is kept either way. Set `UI=false` (also `0`, `no`, or `off`) to make `/ui` and its endpoints return 404. That does not change `GET /`.

The full variable list is in the [Docker](#docker) section and in `.env.example`. Leave `UI` empty to keep the page on. Set `UI` to `false` to turn it off.

Open it in a browser on the host port published in Compose. The example publishes **8880**. The process listens on 8080 inside the container, and that port is not the one you put in the browser or in Home Assistant.

```powershell
Start-Process "http://<WHISKER-PRIVATE-API-HOST-IP>:8880/ui"
```

The page has six parts:

- **Service health.** Uptime, package version, git commit when the image or checkout has one, and whether `USER_ID` and `API_KEY` are set. The key is masked. Its length is shown so you can compare it with the value you captured, without the value itself.
- **Last error.** The most recent failure and the time it happened (`GET /`, voltage history, a live-voltage error, or a manual query).
- **Current GET / payload.** The last successful JSON body this process returned on `GET /`, which is the body Home Assistant received.
- **Recent incoming requests.** Time, client IP, method and path, status, response time, and the body returned. Home Assistant's poll is `GET /`. Polls of the UI status itself are not listed.
- **Upstream calls.** Method, URL, status, timing, error, and the redacted response. The latest user document and voltage history calls that fed `GET /` stay pinned above the rolling list. With `DEBUG=true`, the extra swagger reads show up in that list and in `GET /debug/raw`. They do not show in the console when `DEBUG` is off, but the user and voltage calls for `GET /` are still in the UI.
- **Query Whisker now.** A button that calls Whisker immediately, with no cache, and shows the raw user document, the raw voltage history (including a retry without `localDate` when the dated call returns 400), the resulting Home Assistant payload, and how long each step took. Compare that time with Home Assistant's 10 second REST timeout. This button does not change what the next `GET /` returns.

`GET /` aims to answer within 9 seconds. The user document uses that budget first. Whatever time is left is the limit for voltage history. If voltage times out or errors, `GET /` still returns the site and hazard fields, and the voltage fields fall back to `qualityMetric` or null. The query button uses a 20 second limit on purpose, so a slow Whisker call is visible here even when `GET /` has already given up and answered Home Assistant.

Secrets in `x-wl-api-key`, `apiKey`, `deviceKey`, `verificationKey`, and similar fields are masked in the page, in the trace, and in debug logs.

### Experimental live voltage

The in-app gauge is a SignalR stream at `wss://signalr.api.wskr.io/dataHub`, about four samples a second (`Voltage`, `VoltageHi`, `VoltageLo`). The **Live voltage (experimental)** toggle on `/ui` asks this process to open that hub only while the toggle is on, and relays samples to the page with server-sent events. Turn it off and the hub connection closes. It is not opened by `GET /`, and those samples are not added to the Home Assistant payload.

The hub steps match the public Ting clients: a MessagePack handshake (`{"protocol":"messagepack","version":1"}`), then `UnInitializeStreaming` and `InitializeStreaming` with `StationId` set to the device serial and `DataElement` set to `ComboBinaryData`. The API key is passed as a hub argument and is not shown on the page. Hub errors (handshake failure, a rejected subscription, a closed socket) are printed in the live log.

This path was checked against a local stand-in of that protocol. It was not run against a live Whisker account here, so treat a failure in that panel as a report you can read, not as a broken `GET /`. The hub keeps one subscription per station. This client sends `UnInitializeStreaming` before subscribing and again when you turn the stream off. If the Ting app's live gauge goes blank after a dropped connection, turn this stream on and off once so the release is sent, or reopen the Ting app.

`SIGNALR_URL` overrides the hub address. Leave it unset to use `wss://signalr.api.wskr.io/dataHub`. It has no effect on `GET /`.

```powershell
Invoke-RestMethod "http://<WHISKER-PRIVATE-API-HOST-IP>:8880/upstream/api/v1/Devices/<serial>/voltage?userId=<USER_ID>&localDate=2026-12-01"
```

## Getting Environment Variables

`USER_ID` and `API_KEY` come from the Ting app's request to `api.wskr.io`. Put them in `.env` (see `.env.example`) or in the `environment` entries of your compose file.

- `API_KEY` is the `x-wl-api-key` request header.
- `USER_ID` is the numeric segment in `GET /api/v1/Users/<userid>`.

On Android, follow [Android](#android-postman-or-another-https-proxy). The Play Store app ignores user-installed CA certificates, so a proxy cannot see those calls until the app is patched. On iOS, or when a proxy can already see Ting's HTTPS traffic, follow [Proxyman](#proxyman-ios-or-an-existing-proxy).

### Android (Postman or another HTTPS proxy)

Patch the Ting / Whisker Labs APK so it trusts a user CA, install that build, and read the call from [Postman](https://www.postman.com/) or [Proxyman](https://proxyman.io/). These steps capture the account that is signed in on that device.

The same flow works on a physical phone and in an Android emulator. `adb devices` lists the emulator, and you install the patched APK and the proxy CA inside it. Postman and Proxyman are interchangeable HTTPS proxies here. A patched Ting / Whisker Labs APK (for example 10.0.3) in an emulator, with Proxyman as the proxy, is a known-good setup. On the Android emulator, set the proxy host to `10.0.2.2` (the emulator's alias for the computer running the proxy) and the port the proxy shows.

#### Prerequisites

- **JDK on `PATH`.** `java -version` must succeed. apktool and the signer run on Java. If the command is not recognized (`java` is not recognized on Windows, `java: command not found` on macOS and Linux), install a JDK and open a new terminal.
- **apktool.** Install it from [apktool.org](https://apktool.org/docs/install/), or download `apktool.jar` and run `java -jar apktool.jar` in place of `apktool`.
- **Android platform-tools.** `adb` must be on `PATH`. On the phone, enable USB debugging (Developer options) and accept the debugging prompt so `adb devices` lists the device.
- **An HTTPS proxy that can export its CA.** The Postman desktop app is enough: open **Tools → Proxy** and start a session. Proxyman or mitmproxy work the same way once you have a CA file and a host and port.

#### 1. Obtain the APK

From the device, phone or emulator (the Play Store copy):

```bash
adb shell pm list packages
adb shell pm path <package>
adb pull <device-path> ting.apk
```

In the package list, use the Ting / Whisker Labs package name. `pm path` prints `package:/data/app/.../base.apk`. Pass the path after `package:` to `adb pull`. When several paths are printed, pull `base.apk`; it contains the manifest.

A single APK from a trusted mirror works as well. A mirror build is one file, which avoids reassembling a split Play Store install.

#### 2. Decode

```bash
apktool d ting.apk -o ting_decoded
```

With only the jar: `java -jar apktool.jar d ting.apk -o ting_decoded`.

#### 3. Escape the bare `&` in the manifest

apktool rebuild fails on this APK until a raw `&` in `ting_decoded/AndroidManifest.xml` is fixed. The message is `entity name must immediately follow the '&'`, often around line 150.

Open `AndroidManifest.xml`, find that `&`, and replace it with `&amp;`. If the attribute is unnecessary, delete the attribute instead. Edit only a bare `&`. Existing entities (`&amp;`, `&lt;`, and similar) are already valid.

[apk-mitm](https://github.com/shroudedcode/apk-mitm) stops on this same error. Decoding with apktool, fixing the manifest, and rebuilding is the reliable way through it.

#### 4. Make the app trust user CAs

Android 7 and later ignore user-installed CAs unless the app opts in with a network security config. That is why a stock Ting install stays invisible to the proxy.

Create `ting_decoded/res/xml/network_security_config.xml` (create the `xml` directory if it is missing):

```xml
<?xml version="1.0" encoding="utf-8"?>
<network-security-config>
    <base-config cleartextTrafficPermitted="true">
        <trust-anchors>
            <certificates src="system" />
            <certificates src="user" />
        </trust-anchors>
    </base-config>
</network-security-config>
```

`<certificates src="user" />` is what trusts the proxy CA, alongside the system CAs. `cleartextTrafficPermitted="true"` is optional and matches a typical MITM config; omit that attribute to leave cleartext HTTP blocked.

On the `<application>` element in `ting_decoded/AndroidManifest.xml`, set:

```xml
android:networkSecurityConfig="@xml/network_security_config"
```

When `android:networkSecurityConfig` is already set, keep that attribute and edit the XML file it names so the base config trusts both `system` and `user` certificates.

#### 5. Rebuild

```bash
apktool b ting_decoded -o ting_patched.apk
```

With only the jar: `java -jar apktool.jar b ting_decoded -o ting_patched.apk`.

If the `&` error appears again, another raw `&` is still in the manifest.

#### 6. Sign and install

Sign the rebuilt APK. With [uber-apk-signer](https://github.com/patrickfav/uber-apk-signer):

```bash
java -jar uber-apk-signer.jar -a ting_patched.apk
```

The signed file is `ting_patched-aligned-debugSigned.apk`, in the same directory as `ting_patched.apk`. `apksigner` from Android build-tools is an equivalent.

Uninstall the Play Store Ting app before installing. The patched file uses a different signature, and a patched build will not take updates from the Play Store.

```bash
adb uninstall <package>
adb install ting_patched-aligned-debugSigned.apk
```

Uninstalling from the phone's app settings is the same step. To return to the official app later, uninstall the patched build and install Ting from the Play Store again.

#### 7. Install the proxy CA and set the Wi-Fi proxy

1. On the computer, start the proxy. In Postman desktop, open **Tools → Proxy** and start a session (current Postman defaults to port **5559**). In Proxyman, use the proxy address shown at the center-top of the window. A physical phone and the computer must be on the same Wi-Fi network. In an Android emulator, set the proxy host to `10.0.2.2` and the port Postman or Proxyman shows.
2. Copy the proxy CA onto the phone. Postman writes `postman-proxy-ca.crt` after the first session:
   - macOS: `~/Library/Application Support/Postman/proxy`
   - Windows: `%AppData%\Postman\proxy`
   - Linux: `~/.config/Postman/proxy`

   `adb push postman-proxy-ca.crt /sdcard/Download/` places it in Downloads.
3. On the phone, install that file as a CA certificate: **Settings → Security → Encryption & credentials → Install a certificate → CA certificate**. Accept the system warning. Labels differ by Android version and manufacturer (on newer Android it is often **Security & privacy → More security settings**). Choose **CA certificate**.
4. Open the connected Wi-Fi network, set the proxy to **Manual**, and enter the proxy host and port. On a phone, the host is the computer's LAN address. On an Android emulator, the host is `10.0.2.2`.

#### 8. Read the key and user ID from the Ting request

Open the Ting app and let the account load. In the proxy, find the GET request to `api.wskr.io` for `/api/v1/Users/<userid>`.

- `x-wl-api-key` → `API_KEY`
- The numeric segment after `Users/` → `USER_ID`

```
USER_ID=123456
API_KEY="value-from-x-wl-api-key"
```

Those names match `.env.example` and `docker-compose.example.yml`. The server reads `USER_ID` and `API_KEY`. The other variables it reads (`DEBUG`, `LOG_LEVEL`, `UI`, `SIGNALR_URL`, `GIT_COMMIT`, `SOURCE_COMMIT`) are listed under [Docker](#docker). It does not read `PORT` or `TZ`.

After the values are saved, set the phone's Wi-Fi proxy back to **None**. Remove the CA certificate when you no longer need to capture traffic. With those two variables set, the API keeps running after you uninstall the patched app and return to the Play Store build.

#### Common problems

- **`java` is not recognized** (or `java: command not found`). Install a JDK and confirm `java -version` in a new terminal. apktool and uber-apk-signer both require it.
- **apk-mitm fails** with `entity name must immediately follow the '&'`. That one-shot patch stops on Ting's bare `&` in the manifest. Decode with apktool, escape or remove that `&`, then rebuild.
- **No Ting HTTPS traffic in the proxy.** Android 7 and later ignore user CAs unless the app opts in through `networkSecurityConfig`. The file in step 4 is that opt-in. Also confirm the Wi-Fi proxy host is the computer's LAN address (or `10.0.2.2` in an Android emulator), the port matches the proxy session, and the session is running.
- **`adb install` reports `INSTALL_FAILED_UPDATE_INCOMPATIBLE`.** The Play Store app is still installed. Uninstall it, then install the signed APK.

### Proxyman (iOS or an existing proxy)

To get your API key and user ID, you'll need to setup a proxy to intercept the requests from the Ting app. I recommend using [Proxyman](https://proxyman.io/), which has a free version available. Once you have a proxy installed, on your device you'll need to enter the proxy URL (in Proxyman this is at the center-top of the screen) in your proxy settings. Once you've done that, you _may_ need to install a CA Certificate for your mobile device. For Proxyman, this can be found [here](https://docs.proxyman.io/debug-devices/ios-device). Once all of that is done, proceed to open the Ting app and in Proxyman, search for a request to `api.wskr.io`. Find the `/api/v1/Users/:userid` route (with the GET method) and click on it. In the request details, you'll find your API key under the `x-wl-api-key` header and your user ID in the URL (the numbers after `Users/`).

Use the same two fields: `x-wl-api-key` is `API_KEY`, and the number after `Users/` is `USER_ID`.

On Android, install the Proxyman CA the same way as any other proxy CA, and patch the app with the [Android](#android-postman-or-another-https-proxy) steps so Ting trusts it. Then watch `api.wskr.io` in Proxyman.

## Voltage

`GET /` includes these fields beside the existing site and hazard fields:

| Field | Meaning |
| --- | --- |
| `voltage` | Latest sample, in volts |
| `voltage_at` | Timestamp of that sample (`t` from the history row, or `qualityMetric.timestampUtc`) |
| `voltage_high` | Highest voltage in the set being summarized |
| `voltage_low` | Lowest voltage in that set |
| `voltage_average` | Mean of that set |
| `voltage_source` | `devices/voltage` or `qualityMetric` |

No new environment variables. The history request uses the same `USER_ID` and `API_KEY` (`x-wl-api-key`).

The primary source is the public swagger route `GET /api/v1/Devices/{serialNumber}/voltage?userId&localDate` (`VoltageDatum` rows `{ v, t }`). `localDate` is midnight on the site's calendar day (`sites[0].timeZone`, an IANA name such as `America/New_York`). An unrecognized time zone uses the UTC calendar day. `voltage` is the latest `v`. The high, low, and average are the max, min, and mean of that day's samples. A `400` from that dated request is retried once without `localDate`.

If the history call fails or returns no samples, and `devices[0].qualityMetric` includes `averageVoltage`, `highVoltage`, or `lowVoltage`, those numbers are used and `voltage_source` is `qualityMetric`. Swagger defines `qualityMetric` on `Device`. A captured live `GET /api/v1/Users/{id}` device object omitted `qualityMetric`, so on a payload shaped like that the fallback is empty too.

When neither source has a number, every voltage field is JSON `null`. The other `GET /` fields are still returned. A failed history call logs one `[voltage]` line (the API key is redacted). The same line is not repeated on later polls until the request succeeds again.

The in-app gauge is a separate SignalR stream at `wss://signalr.api.wskr.io/dataHub` (about four samples a second: `Voltage`, `VoltageHi`, `VoltageLo`). `GET /` does not open that socket. `voltage_at` shows how old the history sample is. The troubleshooting UI can open the hub on demand; see [Experimental live voltage](#experimental-live-voltage). Those samples are not copied onto `GET /`.

## Usage

Add the following to your Home Assistant `configuration.yaml`. In `resource`, keep the placeholder and fill in the host and the published host port. The example Compose file publishes **8880**, and the process listens on 8080 inside the container. Home Assistant and `/ui` use the host port.

Current Home Assistant no longer accepts `platform: template` under `sensor:`. Put template sensors under the top-level `template:` key.

```yaml
sensor:
  - platform: rest
    name: Whisker Site
    resource: http://<WHISKER-PRIVATE-API-HOST-IP>:8880
    value_template: "{{ value_json.site_id }}"
    scan_interval: 60
    method: GET
    json_attributes:
      - "site_id"
      - "hazard_powerQualityHazard"
      - "hazard_isFire"
      - "voltage"
      - "voltage_at"
      - "voltage_high"
      - "voltage_low"
      - "voltage_average"
      - "voltage_source"

template:
  - sensor:
      - name: "Power Quality Hazard"
        unique_id: whisker_power_quality_hazard
        state: "{{ state_attr('sensor.whisker_site', 'hazard_powerQualityHazard') }}"
      - name: "Power Fire"
        unique_id: whisker_power_fire
        state: "{{ state_attr('sensor.whisker_site', 'hazard_isFire') }}"
      - name: "Voltage"
        unique_id: whisker_voltage
        device_class: voltage
        state_class: measurement
        unit_of_measurement: "V"
        availability: "{{ state_attr('sensor.whisker_site', 'voltage') is number }}"
        state: "{{ state_attr('sensor.whisker_site', 'voltage') }}"
      - name: "Voltage High"
        unique_id: whisker_voltage_high
        device_class: voltage
        state_class: measurement
        unit_of_measurement: "V"
        availability: "{{ state_attr('sensor.whisker_site', 'voltage_high') is number }}"
        state: "{{ state_attr('sensor.whisker_site', 'voltage_high') }}"
      - name: "Voltage Low"
        unique_id: whisker_voltage_low
        device_class: voltage
        state_class: measurement
        unit_of_measurement: "V"
        availability: "{{ state_attr('sensor.whisker_site', 'voltage_low') is number }}"
        state: "{{ state_attr('sensor.whisker_site', 'voltage_low') }}"
      - name: "Voltage Average"
        unique_id: whisker_voltage_average
        device_class: voltage
        state_class: measurement
        unit_of_measurement: "V"
        availability: "{{ state_attr('sensor.whisker_site', 'voltage_average') is number }}"
        state: "{{ state_attr('sensor.whisker_site', 'voltage_average') }}"
      - name: "Voltage Updated"
        unique_id: whisker_voltage_at
        availability: "{{ state_attr('sensor.whisker_site', 'voltage_at') not in [none, ''] }}"
        state: "{{ state_attr('sensor.whisker_site', 'voltage_at') }}"
      - name: "Voltage Source"
        unique_id: whisker_voltage_source
        availability: "{{ state_attr('sensor.whisker_site', 'voltage_source') not in [none, ''] }}"
        state: "{{ state_attr('sensor.whisker_site', 'voltage_source') }}"
```
