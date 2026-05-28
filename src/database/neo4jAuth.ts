function parseNeo4jAuth(authValue?: string): { username: string; password: string } {
  if (!authValue) {
    return { username: '', password: '' };
  }

  const separatorIndex = authValue.indexOf('/');

  if (separatorIndex < 0) {
    return { username: authValue, password: '' };
  }

  return {
    username: authValue.slice(0, separatorIndex),
    password: authValue.slice(separatorIndex + 1),
  };
}

export function getNeo4jCredentials(): { username: string; password: string } {
  const parsedAuth = parseNeo4jAuth(process.env.NEO4J_AUTH);

  return {
    username: parsedAuth.username || process.env.NEO4J_USERNAME || '',
    password: parsedAuth.password || process.env.NEO4J_PASSWORD || '',
  };
}

export function getNeo4jPassword(): string {
  return getNeo4jCredentials().password;
}
