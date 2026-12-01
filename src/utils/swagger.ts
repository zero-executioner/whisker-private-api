import { SWAGGER_GETS, SwaggerGet } from "./swaggerGets";

interface CompiledGet extends SwaggerGet {
  parts: string[];
  staticCount: number;
}

function isParam(part: string): boolean {
  return part.startsWith("{") && part.endsWith("}");
}

const compiled: CompiledGet[] = SWAGGER_GETS.map(item => {
  const parts = item.path.split("/").slice(1);
  return {
    path: item.path,
    query: item.query,
    parts,
    staticCount: parts.filter(part => !isParam(part)).length,
  };
}).sort((a, b) => {
  if (a.staticCount !== b.staticCount) {
    return b.staticCount - a.staticCount;
  }
  if (a.parts.length !== b.parts.length) {
    return b.parts.length - a.parts.length;
  }
  if (a.path < b.path) return -1;
  if (a.path > b.path) return 1;
  return 0;
});

export function listSwaggerGets(): SwaggerGet[] {
  return SWAGGER_GETS;
}

/**
 * Match a concrete path to a documented GET.
 * Literal templates win over templates where the same segment is a parameter,
 * so /api/v1/Users/roles does not bind "roles" as a user id.
 */
export function matchSwaggerGet(pathname: string): SwaggerGet | null {
  let decoded: string;
  try {
    decoded = pathname
      .split("/")
      .map(part => decodeURIComponent(part))
      .join("/");
  } catch {
    return null;
  }
  if (!decoded.startsWith("/")) {
    decoded = `/${decoded}`;
  }
  if (decoded.includes("\\") || decoded.includes("//")) {
    return null;
  }
  const parts = decoded.split("/").slice(1);
  if (
    parts.length === 0 ||
    parts.some(part => part === "" || part === "." || part === "..")
  ) {
    return null;
  }

  for (const candidate of compiled) {
    if (candidate.parts.length !== parts.length) {
      continue;
    }
    let matched = true;
    for (let i = 0; i < parts.length; i++) {
      const expected = candidate.parts[i];
      const actual = parts[i];
      if (isParam(expected)) {
        if (!actual) {
          matched = false;
          break;
        }
      } else if (expected !== actual) {
        matched = false;
        break;
      }
    }
    if (matched) {
      return { path: candidate.path, query: candidate.query };
    }
  }
  return null;
}
