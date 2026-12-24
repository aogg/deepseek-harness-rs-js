"""Apply the readable optional-plugin startup adapter to the pinned Web shell.

前端产物目录：rs-js/dist/web（vite build 输出，见 web/vite.config.ts build.outDir）。
"""
from pathlib import Path
import hashlib,re
ROOT=Path(__file__).resolve().parents[1]
DIST_WEB=ROOT/'dist/web'
assets=DIST_WEB/'assets'
bundles=list(assets.glob('index-*.js'))
if len(bundles)!=1: raise RuntimeError('expected one pinned Web shell bundle')
bundle=bundles[0]
source=bundle.read_text(encoding='utf-8')
marker='__dshBootPluginEntries'
if marker not in source:
    begin=source.index('async runPluginBoot(')
    end=source.index('assertEntriesActive(){',begin)
    body=source[begin:end]
    # 识别被压缩后的启动清单构造：const u=[<group>,...this.manifest.plugins.map(x=>x.id).filter(x=>x!==<group>),<leaf>];
    # 名字随压缩器版本可能变化，因此按结构匹配而不是写死标识符。
    match=re.search(r'const (\w+)=\[(\w+),\.\.\.this\.manifest\.plugins\.map\((\w+)=>\3\.id\)\.filter\(\3=>\3!==\2\),(\w+)\];',body)
    if not match or 'await Promise.all(' not in body[match.end():]:
        raise RuntimeError('Web shell startup contract changed; review the adapter')
    ids_var=match.group(1)
    loader_match=re.search(r'const (\w+)=\w+\.loader;',body)
    if not loader_match: raise RuntimeError('Web shell loader variable changed; review the adapter')
    loader_var=loader_match.group(1)
    replacement=(body[:match.start()]+match.group(0)
        +f'await __dshBootPluginEntries({loader_var},{ids_var},this.status,__dshOptionalPluginIds(globalThis.__DSH_BOOT__),()=>this.assertEntriesActive())}}')
    source=source[:begin]+replacement+source[end:]
    source='import{bootPluginEntries as __dshBootPluginEntries,optionalClientPluginIds as __dshOptionalPluginIds}from"./optional-plugin-boot.js";\n'+source
    # The vendored source map no longer maps the adapted boot method.
    source=source.replace('//# sourceMappingURL='+bundle.name+'.map','')
    bundle.write_text(source,encoding='utf-8')
helper=(ROOT/'web/src/optional-plugin-boot.js').read_bytes()
(assets/'optional-plugin-boot.js').write_bytes(helper)
revision=hashlib.sha256(helper).hexdigest()[:16]
source=re.sub(r'\./optional-plugin-boot\.js(?:\?rev=[a-f0-9]+)?',f'./optional-plugin-boot.js?rev={revision}',source)
bundle.write_text(source,encoding='utf-8')
index=DIST_WEB/'index.html'
html=index.read_text(encoding='utf-8')
revision=hashlib.sha256(bundle.read_bytes()).hexdigest()[:16]
html=re.sub(re.escape('/assets/'+bundle.name)+r'(?:\?rev=[a-f0-9]+)?','/assets/'+bundle.name+'?rev='+revision,html)
index.write_text(html,encoding='utf-8')
print('patched optional client plugin startup; core readiness remains strict')