import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { InMemoryTransport } from '@modelcontextprotocol/sdk/inMemory.js';
import ResearchMCPServer from '../../research-server';

// hela-mcp-ecosystem#11: a name this cell does not have must come back as an error result, not as text
// that a caller (or hela.pipe) reads as success.
describe('unknown tool contract', () => {
  let client: Client;

  beforeEach(async () => {
    const app = new ResearchMCPServer();
    const [clientTransport, serverTransport] = InMemoryTransport.createLinkedPair();
    client = new Client({ name: 'unknown-tool-test', version: '1.0.0' });
    await app['server'].connect(serverTransport);
    await client.connect(clientTransport);
  });

  afterEach(async () => {
    await client.close();
  });

  test('an unknown name is an error result', async () => {
    const result = await client.callTool({ name: 'get_current_time', arguments: {} });
    expect(result.isError).toBe(true);
    expect(result.content).toEqual([{ type: 'text', text: 'Unknown tool: get_current_time' }]);
  });

  test('a known tool still succeeds without isError', async () => {
    const result = await client.callTool({ name: 'data_export', arguments: { data: [{ a: 1 }], format: 'json' } });
    expect(result.isError).toBeFalsy();
  });
});
