import { parseArgs } from 'node:util'
import { getGristTable } from './utilities/grist_api.js'

const {
  values: { table },
} = parseArgs({
  options: { table: { type: 'string' } },
})

const rows = await getGristTable(table, 'oUjutoUDF9xP29sxnd6SNX')

if (rows) process.stdout.write(rows)
// Set the exit code rather than calling process.exit(), so async pino can flush the logs.
else process.exitCode = 1
