/**
 * Web application entry: thin bootstrap over the shell library. Everything —
 * loader holding, module-table seeding, AppRoot gate, plugin assembly — lives
 * in @deepseek-ai/dsh-client-web; this file only finds the mount point.
 */
// rs-js dual theme: official dsh 0.4 tokens (scoped to html[data-dsh-rs-theme="official"])
// plus legacy-theme token backfill and shared compatibility aliases.
import './themes/official.css'
import './themes/legacy-compat.css'
import './themes/compat-aliases.css'
import { AppWebEntry } from '@deepseek-ai/dsh-client-web'

const el = document.getElementById('root')
if (el === null) throw new Error('web app: missing #root')
void new AppWebEntry(el).run()
