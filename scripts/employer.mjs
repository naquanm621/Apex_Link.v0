// Admin tool for the employer approval queue (beta: no admin UI yet).
//
//   pnpm employer list              show employers and their status
//   pnpm employer approve <email>   unlock an employer account
//   pnpm employer revoke <email>    lock it again
//
// Reads DATABASE_URL from .env.local (or the environment). Point it at the
// production database to approve real employers.
import { config } from 'dotenv'
import pg from 'pg'

config({ path: '.env.local', quiet: true })

const [command, rawEmail] = process.argv.slice(2)
const email = rawEmail?.trim().toLowerCase()

if (!process.env.DATABASE_URL) {
  console.error('DATABASE_URL is not set (add it to .env.local).')
  process.exit(1)
}

const client = new pg.Client({ connectionString: process.env.DATABASE_URL })
await client.connect()

try {
  if (command === 'list') {
    const { rows } = await client.query(
      `select email, name, "employerStatus", "createdAt"
         from "user" where role = 'employer' order by "createdAt"`,
    )
    if (rows.length === 0) console.log('No employer accounts.')
    else console.table(rows)
  } else if ((command === 'approve' || command === 'revoke') && email) {
    const status = command === 'approve' ? 'approved' : 'pending'
    const { rowCount } = await client.query(
      `update "user" set "employerStatus" = $1, "updatedAt" = now()
        where email = $2 and role = 'employer'`,
      [status, email],
    )
    if (rowCount === 0) {
      console.error(`No employer account found for ${email}.`)
      process.exitCode = 1
    } else {
      console.log(`${email} is now ${status}.`)
    }
  } else {
    console.log(
      'Usage: pnpm employer list | approve <email> | revoke <email>',
    )
    process.exitCode = 1
  }
} finally {
  await client.end()
}
