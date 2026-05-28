import neo4j, { Record, RecordShape } from 'neo4j-driver';
import { getNeo4jCredentials } from './neo4jAuth';

export class Neo4jClient {
  private credentials = getNeo4jCredentials();

  private driver = neo4j.driver(
    process.env.NEO4J_URL || '',
    neo4j.auth.basic(this.credentials.username, this.credentials.password),
    { disableLosslessIntegers: true },
  );

  /**
   * Execute the given query and process the results
   * @param query
   * @private
   */
  public async executeQuery<T extends RecordShape>(
    query: string,
  ): Promise<Array<Record<T>>> {
    const session = this.driver.session({
      database: process.env.NEO4J_DATABASE,
    });
    const result = await session.executeRead(
      (tx) => tx.run(query),
      { timeout: Number(process.env.NEO4J_QUERY_TIMEOUT) || 5000 },
    );
    await session.close();

    return result.records;
  }

  async destroy() {
    await this.driver.close();
  }
}
