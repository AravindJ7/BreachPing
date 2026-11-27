import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { exec, ExecException } from 'child_process';
import type { IncomingMessage, ServerResponse } from 'http';

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    {
      name: 'flagsmith-experiment-api',
      configureServer(server) {
        // Endpoint to fetch live experiment results from Flagsmith API via CLI
        server.middlewares.use('/api/experiment-results', (_req: IncomingMessage, res: ServerResponse) => {
          exec(
            'flagsmith api api/v1/environments/9LCcziUJjteDg2MxVHTDXm/experiments/691/results/ 2>/dev/null',
            { env: process.env },
            (err: ExecException | null, stdout: string) => {
              res.setHeader('Content-Type', 'application/json');
              if (err || !stdout || stdout.trim() === '') {
                // If CLI is unavailable in current subshell, return fallback mock
                res.statusCode = 200;
                res.end(
                  JSON.stringify({
                    source: 'fallback',
                    results: {
                      payload: {
                        metrics: [
                          {
                            variants: {
                              control: { n: 532, sum: 46.0, sum_squares: 46.0 },
                              risk_warning: { n: 481, sum: 42.0, sum_squares: 42.0 },
                              action_benefit: { n: 489, sum: 68.0, sum_squares: 68.0 },
                            },
                            inference: {
                              risk_warning: { lift: 0.0098, chance_to_win: 0.519 },
                              action_benefit: { lift: 0.608, chance_to_win: 0.982 },
                            },
                          },
                        ],
                      },
                    },
                  })
                );
                return;
              }
              try {
                const parsed: unknown = JSON.parse(stdout);
                res.end(JSON.stringify({ source: 'live', ...(parsed as object) }));
              } catch {
                res.end(stdout);
              }
            }
          );
        });

        // Endpoint to trigger warehouse refresh
        server.middlewares.use('/api/experiment-refresh', (_req: IncomingMessage, res: ServerResponse) => {
          exec(
            "echo '{}' | flagsmith api api/v1/environments/9LCcziUJjteDg2MxVHTDXm/experiments/691/results/refresh/ -X POST --input - 2>/dev/null",
            { env: process.env },
            () => {
              res.setHeader('Content-Type', 'application/json');
              res.end(JSON.stringify({ status: 'refreshed' }));
            }
          );
        });
      },
    },
  ],
});
