import fs from 'fs'
import path from 'path'
import strip from 'strip-comments'

function processDir(dir) {
  for (const file of fs.readdirSync(dir)) {
    const full = path.join(dir, file)
    const stat = fs.statSync(full)

    if (stat.isDirectory()) {
      processDir(full)
    } else if (/\.(ts|tsx)$/.test(file)) {
      const content = fs.readFileSync(full, 'utf8')
      const stripped = strip(content)

      fs.writeFileSync(full, stripped, 'utf8')
      console.log('Processed:', full)
    }
  }
}

processDir('./src')
