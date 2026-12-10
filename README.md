# whisker-private-api
### NOTICE: I am attempting to restart development of this project.

An API to expose a Ting sensor's information for use Home Assistant

TODO:

- [ ] Add support for multiple sensors
- [x] Add voltage readings from device history (`GET /api/v1/Devices/{serial}/voltage`), using `qualityMetric` when the user document includes it
- [ ] Add live voltage readings (SignalR)

## Installation

### Docker

1. Create a docker-compose.yml file with the contents in the `docker-compose.example.yml` file (in this repository).
2. Fill in your enviroment variables (see [Getting Environment Variables](#getting-environment-variables))
3. Run `docker compose up -d --build`

The example Compose file builds the image from this repository. Debug logging is not in the archived `ghcr.io/milanmdev/whisker-private-api` image.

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

Docker Compose (from the example file):

```yaml
environment:
  - USER_ID=
  - API_KEY=
  - DEBUG=true
```

On Windows PowerShell, from the directory that contains your compose file:

```powershell
docker compose up -d --build
docker compose logs -f
```

Each Home Assistant poll of `GET /` triggers `GET https://api.wskr.io/api/v1/Users/{USER_ID}`, then `GET https://api.wskr.io/api/v1/Devices/{serial}/voltage` for that device. In debug mode each request is logged with its method, URL, HTTP status, elapsed time, and the full pretty-printed JSON body, so every field is visible. There is no background poller in this service.

With debug on, that same poll also calls the account-scoped swagger reads (every site and sensor on the user, not only the first): user conditions and roles, notifications, billing subscriptions, sites, and for each sensor the device, circuit name, install history, today's power quality and voltage (`v1` and `v2`), voltage daily summary, quality and system metrics, version, review status, fire-algorithm output, electrical and utility fire-hazard status, events, and frozen-pipe status. Each call is logged with its method, URL, HTTP status, elapsed time, and the full pretty-printed JSON body. Those extra reads start after `GET /` has already sent the Home Assistant payload, so they do not hold the REST sensor. A failure on one of them does not change that payload. Date-range, fleet, and admin routes are not called on their own. `GET /debug/raw` still waits for a fresh copy of the set before it responds.

While debug is on, `GET /debug/raw` returns the latest captured upstream payloads (the same redacted JSON), including the user document and the voltage history response. It is `404` when debug is off, and it does not change `GET /`. The capture is filled by `GET /` or by `GET /debug/raw` itself. The [troubleshooting UI](#troubleshooting-ui) is a separate page and does not require this flag.

```powershell
Invoke-RestMethod http://<WHISKER-PRIVATE-API-HOST-IP>:<PORT>/debug/raw
```

`GET /upstream` lists every documented swagger GET. `GET /upstream/<path>` calls that GET and forwards the query string, with the configured `x-wl-api-key`. POST, PUT, PATCH, and DELETE are not proxied. Debug logging applies to these calls when the flag is on, and the route still works when the flag is off.

```powershell
Invoke-RestMethod "http://<WHISKER-PRIVATE-API-HOST-IP>:<PORT>/upstream/api/v1/Devices/<serial>/voltage?userId=<USER_ID>&localDate=2026-12-01"
```

## Troubleshooting UI

The service serves a single HTML page at `/ui` so you can see, from a browser on the LAN, whether `GET /` is returning data. It is on by default. It does not depend on `DEBUG`.

```powershell
start http://<WHISKER-PRIVATE-API-HOST-IP>:<PORT>/ui
```

Use the same host and port as the Home Assistant REST sensor. The container listens on 8080. A published host port such as 8880 is the port in that URL.

The page has five parts:

- **Service.** Uptime, the time the process started, the version from `package.json`, and the git commit when the image or checkout still has `.git` (or `GIT_COMMIT` / `SOURCE_COMMIT`). `USER_ID` is shown as set or missing. `API_KEY` is shown as set or missing, and the value is masked.
- **Last error.** The most recent failure while building `GET /` (the user document, or the voltage history call), with the time. A later `GET /` that succeeds clears the banner. Older failures stay in the tables.
- **GET / as Home Assistant receives it.** The last status, how long it took, and the JSON body. **Fetch GET / now** runs the same request Home Assistant polls. The page refreshes itself every few seconds.
- **Recent requests to this service.** Time, client IP, method, path, status, response time, and the response body. The page's own polls of `/ui` are not listed, so a Home Assistant `GET /` stays visible. The client IP is the TCP peer. In Docker that is often the bridge or the host.
- **Recent calls to api.wskr.io.** Method, URL, status, timing, error text, and the raw response. `x-wl-api-key`, `apiKey`, `deviceKey`, `verificationKey`, and the other secret-shaped fields are masked the same way as the debug logs.

The history is an in-memory ring (the last 40 incoming requests and the last 80 upstream calls). It is dropped when the process exits. There is no database.

Set `UI_ENABLED=false` (also `0`, `no`, or `off`) to turn the page off. `/ui` and `/ui/data` are then `404`. Leave the variable unset or empty to keep the page on. Anyone who can open the published port can open the page, and it shows the same site and device fields as `GET /`. On a LAN that is the point. If the port is reachable past your network, set `UI_ENABLED=false`.

`DEBUG` and `/debug/raw` are unchanged and separate:

- The page works with debug off. Normal Home Assistant use does not need `DEBUG`.
- `DEBUG` still turns on stdout logs of each upstream call and the full JSON body, and it still triggers the extra account-scoped swagger reads. Those reads no longer delay the `GET /` response.
- `GET /debug/raw` is still the latest redacted capture of that debug set, and it is still `404` when debug is off. The page is the place to look during normal operation. `/debug/raw` is the full debug capture when you have opted in.

The user document and the voltage history call share an 8 second budget so `GET /` returns inside Home Assistant's default 10 second REST timeout. If the history call does not finish in the time that is left, voltage falls back to `qualityMetric` or null and the other fields are still returned. The page shows that timeout on the upstream row and in the last error.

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

Those names match `.env.example` and `docker-compose.example.yml`. The server reads `USER_ID` and `API_KEY`.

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

The user document and this history call share an 8 second budget. Home Assistant's REST sensor gives up at 10 seconds by default, so a history call that is still running when the budget runs out is abandoned. Voltage then falls back to `qualityMetric`, or to null, and `GET /` still returns the other fields. The [troubleshooting UI](#troubleshooting-ui) shows the timeout.

The in-app gauge is a separate SignalR stream at `wss://signalr.api.wskr.io/dataHub` (about four samples a second: `Voltage`, `VoltageHi`, `VoltageLo`). This service does not open that socket. `voltage_at` shows how old the history sample is. Live SignalR readings are still a follow-up.

## Usage

Open `http://<WHISKER-PRIVATE-API-HOST-IP>:<PORT>/ui` first (see [Troubleshooting UI](#troubleshooting-ui)). A 200 there with the fields below means this service is doing its part.

Add the following to your Home Assistant `configuration.yaml`. In `resource`, keep the placeholder and fill in the host and port where this API is reachable on your network. A working install has used port **8880**. `docker-compose.example.yml` publishes **8080**, and the server listens on 8080. Use whichever port your container or host actually exposes.

Current Home Assistant no longer accepts `platform: template` under `sensor:`. Put template sensors under the top-level `template:` key.

```yaml
sensor:
  - platform: rest
    name: Whisker Site
    resource: http://<WHISKER-PRIVATE-API-HOST-IP>:<PORT>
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
