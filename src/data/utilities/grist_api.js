import {
  default_log_options,
  handleFetchJson,
} from './data_utilities.js'
import { pino } from 'pino'
import { loadEnvFile } from 'node:process'

const logger = pino(default_log_options('grist api utility'))

/**
 * Run a read-only SQL query against a Grist document through its REST API.
 * The bearer token is read from `GRIST_TOKEN` in `src/data/.env`, loaded on
 * every call.
 *
 * @param {string} query - The SQL query to run, URL-encoded internally.
 * @param {string} doc_id - The Grist document ID to query.
 * @returns {Promise<object|null>} A promise resolving to the API's
 *  `{records: [{id, fields}, ...]}` response body, or null if the request
 *  failed (errors are logged by `handleFetchJson`, not thrown).
 */
export async function simpleGristQuery(query, doc_id) {
  loadEnvFile()

  const url = `https://grist.numerique.gouv.fr/api/docs/${doc_id}/sql?q=${encodeURIComponent(query)}`

  return await handleFetchJson(
    url,
    3000,
    {
      accept: 'application/json',
      Authorization: `Bearer ${process.env.GRIST_TOKEN}`,
    },
    logger,
  )
}

/**
 * Get a table from Grist document through its REST API.
 * The bearer token is read from `GRIST_TOKEN` in `src/data/.env`, loaded on
 * every call.
 *
 * @param {string} table_id - The ID of the table to retrieve.
 * @param {string} doc_id - The Grist document ID to query.
 * @param {string} [format='tsv'] - The format to download the table in (default: 'tsv').
 * @returns {Promise<object|null>} A promise resolving to the API's
 *  `{records: [{id, fields}, ...]}` response body, or null if the request
 *  failed (errors are logged by `handleFetchJson`, not thrown).
 */
export async function getGristTable(table_id, doc_id, format='tsv') {
  loadEnvFile()

  const url = `https://grist.numerique.gouv.fr/api/docs/${doc_id}/download/${format}?tableId=${table_id}`

  return await handleFetchJson(
    url,
    3000,
    {
      accept: 'application/json',
      Authorization: `Bearer ${process.env.GRIST_TOKEN}`,
    },
    logger,
  )
}

/**
 * Download a Grist document as an SQLite database.
 * The bearer token is read from `GRIST_TOKEN` in `src/data/.env`, loaded on
 * every call.
 *
 * @param {string} doc_id - The Grist document ID to download.
 * @returns {Promise<Buffer|null>} A promise resolving to the SQLite file's
 *  bytes, or null if the request failed (errors are logged, not thrown).
 */
export async function downloadGristDB(doc_id) {
  const url = `https://grist.numerique.gouv.fr/api/docs/${doc_id}/download`
  logger.info(`HTTP request with: ${url}`)

  try {
    loadEnvFile()

    const response = await fetch(url, {
      headers: {
        accept: 'application/x-sqlite3',
        Authorization: `Bearer ${process.env.GRIST_TOKEN}`,
      },
    })

    if (!response.ok) {
      throw new Error(
        `HTTP error! status: ${response.status} ${response.statusText}; body: ${await response.text()}`,
      )
    }

    return Buffer.from(await response.arrayBuffer())
  } catch (err) {
    logger.error(`Failed to download Grist document ${doc_id}: ${err}`)
    return null
  }
}
