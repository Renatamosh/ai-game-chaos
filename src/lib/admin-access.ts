export function isAdminRole(role: unknown): boolean {
  return role === "admin";
}

/** Preserve custom crawler groups while protecting administration in each one. */
export function excludeAdminFromRobots(body: string): string {
  const output: string[] = [];
  let group: string[] = [];
  let hasAgent = false;
  let hasDirective = false;
  function flush() {
    if (hasAgent && !group.some((line) => /^Disallow:\s*\/admin\s*(?:#.*)?$/i.test(line.trim()))) {
      group.push("Disallow: /admin");
    }
    output.push(...group);
    group = [];
  }
  for (const line of body.split(/\r?\n/)) {
    if (/^User-agent:/i.test(line.trim())) {
      if (hasAgent && hasDirective) {
        flush();
        hasDirective = false;
      }
      hasAgent = true;
    } else if (/^[\w-]+:/.test(line.trim())) {
      hasDirective = true;
    }
    group.push(line);
  }
  flush();
  if (!hasAgent) output.push("", "User-agent: *", "Disallow: /admin");
  return output.join("\n");
}