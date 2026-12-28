// 复制到 JS 资产仓库根目录：<DSH_JS_REPO>/cypress.config.js
// 首次使用前：
//   npm i -D cypress @testing-library/cypress
// 并把 tests/e2e/cypress/support/dsh-server.js、tests/e2e/cypress/support/e2e.js 放到对应位置。
// 运行方式（本机环境需外部启动 dsh，见 tests/e2e/cypress/launch-dsh.cjs）：
//   node tests/e2e/cypress/launch-dsh.cjs --browser electron --config retries=0 \
//     --spec "tests/e2e/cypress/e2e/dsh-rs/web/settings-panel.cy.js"
const { defineConfig } = require('cypress')
const path = require('path')
const dsh = require('./tests/e2e/cypress/support/dsh-server')

module.exports = defineConfig({
  video: false,
  viewportWidth: 1440,
  viewportHeight: 900,
  e2e: {
    // 不设置 baseUrl：每个场景使用动态端口，测试内使用 server.baseUrl 绝对 URL
    baseUrl: null,
    specPattern: 'tests/e2e/cypress/e2e/**/*.cy.{js,cjs}',
    supportFile: 'tests/e2e/cypress/support/e2e.js',
    // Cypress 会在该目录下自动追加 spec 子目录，cy.screenshot('关键截图/01-xxx') 落到
    // .claude/ai-auto/tests/run/tests/e2e/cypress/e2e/<spec 名子目录>/关键截图/01-xxx.png
    screenshotsFolder: path.join(__dirname, '.claude/ai-auto/tests/run/tests/e2e/cypress/e2e'),
    downloadsFolder: path.join(__dirname, '.claude/ai-auto/tests/run/.downloads'),
    fixturesFolder: false,
    // 不要清空 run 目录里其他 spec 的截图/结果
    trashAssetsBeforeRuns: false,
    // 重试会掩盖不稳定测试，最终执行必须为 0
    retries: {
      runMode: 0,
      openMode: 0,
    },
    // 只调大最大等待；不要写固定 cy.wait(ms)
    defaultCommandTimeout: 15000,
    requestTimeout: 30000,
    responseTimeout: 60000,
    pageLoadTimeout: 90000,
    setupNodeEvents(on, config) {
      on('before:browser:launch', (browser, launchOptions) => {
        // 沙箱 /dev/shm 较小（约 225MB），与既有 Playwright 无头启动保持一致，
        // 使用 /tmp 代替 /dev/shm 并关闭沙箱，避免渲染器共享内存崩溃。
        launchOptions.args.push('--disable-dev-shm-usage', '--no-sandbox')
        return launchOptions
      })
      on('task', {
        readState: () => dsh.readState(),
        killDsh: () => dsh.killDsh(),
        readHomeFile: (options) => dsh.readHomeFile(options || {}),
        waitForSettings: (options) => dsh.waitForSettings(options || {}),
        sampleTimer: (options) => dsh.sampleTimer(options || {}),
        debugRecord: (options) => dsh.debugRecord(options || {}),
        pluginFixture: () => dsh.pluginFixture(),
        makeDirs: (options) => dsh.makeDirs(options || {}),
        rcPairingRequest: (options) => dsh.rcPairingRequest(options || {}),
        rcPairingStatus: (options) => dsh.rcPairingStatus(options || {}),
        readCapture: (options) => dsh.readCapture(options || {}),
        decodeCaptureImages: (options) => dsh.decodeCaptureImages(options || {}),
        controlDsh: (options) => dsh.controlDsh(options || {}),
        statHomePath: (options) => dsh.statHomePath(options || {}),
      })
      return config
    },
  },
})