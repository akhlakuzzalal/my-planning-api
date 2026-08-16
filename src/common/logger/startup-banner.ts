import { CODE, bold, box, dim, reset } from './ansi';

export function printStartupBanner(port: number | string): void {
  const env = process.env.NODE_ENV ?? 'development';
  const time = new Date().toLocaleTimeString();
  const url = `http://localhost:${port}`;

  const lines = [
    `${CODE.green}${bold}🚀 My Plannings API is up and running${reset}`,
    `${dim}────────────────────────────────────${reset}`,
    `${dim}➜${reset}  Local:        ${CODE.cyan}${bold}${url}${reset}`,
    `${dim}➜${reset}  Environment:  ${bold}${env}${reset}`,
    `${dim}➜${reset}  Started at:   ${bold}${time}${reset}`,
  ];

  // eslint-disable-next-line no-console
  console.log(`\n${box(lines)}\n`);
}
