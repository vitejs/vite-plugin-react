## <small>[0.5.41](https://github.com/vitejs/vite-plugin-react/compare/plugin-rsc%400.5.40...plugin-rsc%400.5.41) (2026-12-01)</small>
### Bug Fixes

* **rsc:** only resolve own properties in server reference lookups ([#1597](https://github.com/vitejs/vite-plugin-react/issues/1597)) ([d49c29b](https://github.com/vitejs/vite-plugin-react/commit/d49c29bad398255a71492bae8e57c72b1bfe2857))
* **rsc:** register inline server functions at module scope ([#1598](https://github.com/vitejs/vite-plugin-react/issues/1598)) ([c832fca](https://github.com/vitejs/vite-plugin-react/commit/c832fca51492ba81aeb6156a57542ef09f102424))
* **rsc:** use module runner start offset for server source maps ([#1600](https://github.com/vitejs/vite-plugin-react/issues/1600)) ([08053b4](https://github.com/vitejs/vite-plugin-react/commit/08053b42c54702ff1d8d48664435fca1e6e3ff00))

### Miscellaneous Chores

* **deps:** update all non-major dependencies ([#1594](https://github.com/vitejs/vite-plugin-react/issues/1594)) ([1012150](https://github.com/vitejs/vite-plugin-react/commit/101215073a899ab49af8531473670cafb338ce5b))
* **deps:** update dependency @types/react to ^19.3.3 ([#1595](https://github.com/vitejs/vite-plugin-react/issues/1595)) ([814a97d](https://github.com/vitejs/vite-plugin-react/commit/814a97d63e4963b500d0cc87468c0f91b28dcd07))

## <small>[0.5.40](https://github.com/vitejs/vite-plugin-react/compare/plugin-rsc%400.5.39...plugin-rsc%400.5.40) (2026-11-30)</small>
### Features

* **rsc:** add `setResourceOptionsCallback` to set a nonce on css links and ssr preloads ([#1573](https://github.com/vitejs/vite-plugin-react/issues/1573)) ([447ab62](https://github.com/vitejs/vite-plugin-react/commit/447ab6208f5fd85968e8307735e1198ea17148c2))

### Bug Fixes

* **deps:** update all non-major dependencies ([#1556](https://github.com/vitejs/vite-plugin-react/issues/1556)) ([55585e4](https://github.com/vitejs/vite-plugin-react/commit/55585e4f69f91722df3412dc1f4e9b1ff7cbe325))
* **rsc:** bound the server reference require memo ([#1588](https://github.com/vitejs/vite-plugin-react/issues/1588)) ([db09c53](https://github.com/vitejs/vite-plugin-react/commit/db09c53973ef7dd524701c99f246d38f59526e16))
* **rsc:** don't load `virtual:vite-rsc/encryption-key` outside of server environment ([#1587](https://github.com/vitejs/vite-plugin-react/issues/1587)) ([80cbf1d](https://github.com/vitejs/vite-plugin-react/commit/80cbf1da20ac6d70709faa70268073d0cc67ceca))
* **rsc:** isolate staging for concurrent builds (fix [#1559](https://github.com/vitejs/vite-plugin-react/issues/1559)) ([#1560](https://github.com/vitejs/vite-plugin-react/issues/1560)) ([50172fe](https://github.com/vitejs/vite-plugin-react/commit/50172feeab28c19054feacd258dde36bbd7be3ed))
* **rsc:** limit `findSourceMapURL` to transformed modules ([#1586](https://github.com/vitejs/vite-plugin-react/issues/1586)) ([7f5128b](https://github.com/vitejs/vite-plugin-react/commit/7f5128b168400c55a0b272b3d38d8029eb9e59d6))
* **rsc:** pass environment config for `isFileLoadingAllowed` ([#1584](https://github.com/vitejs/vite-plugin-react/issues/1584)) ([135fbb9](https://github.com/vitejs/vite-plugin-react/commit/135fbb94b7d9b541701bc20beea1c63d72fc8afb))
* **rsc:** share assets manifest between server builds ([#1575](https://github.com/vitejs/vite-plugin-react/issues/1575)) ([980b726](https://github.com/vitejs/vite-plugin-react/commit/980b7261ca4c326491f822494cc39c7f77f8745c))

### Tests

* **rsc:** drop rolldown-specific client sourcemap expectation ([#1558](https://github.com/vitejs/vite-plugin-react/issues/1558)) ([2c6e034](https://github.com/vitejs/vite-plugin-react/commit/2c6e0345c4ce87b6297c53333344eede7285d213))
* **rsc:** keep csp nonce meta across client navigation in example ([#1576](https://github.com/vitejs/vite-plugin-react/issues/1576)) ([3a32fc2](https://github.com/vitejs/vite-plugin-react/commit/3a32fc279cd9dcf79d27bd60ca3ce67e9b4fdd4a))

## <small>[0.5.39](https://github.com/vitejs/vite-plugin-react/compare/plugin-rsc%400.5.38...plugin-rsc%400.5.39) (2026-11-05)</small>
### Features

* **rsc:** allow rejecting server references during decodeReply/decodeAction ([#1520](https://github.com/vitejs/vite-plugin-react/issues/1520)) ([505da21](https://github.com/vitejs/vite-plugin-react/commit/505da21aa13b40470948f25c3d2093f746fc8e03))

### Bug Fixes

* **deps:** update all non-major dependencies ([#1517](https://github.com/vitejs/vite-plugin-react/issues/1517)) ([b3e9835](https://github.com/vitejs/vite-plugin-react/commit/b3e9835ff60cc8ca521f489f452659e3d49ce8bf))
* **deps:** update all non-major dependencies ([#1531](https://github.com/vitejs/vite-plugin-react/issues/1531)) ([ef758ba](https://github.com/vitejs/vite-plugin-react/commit/ef758badba331bfcd182ed56e4e7ac0343d180c2))
* **rsc:** inline packages with react in `dependencies` ([#1550](https://github.com/vitejs/vite-plugin-react/issues/1550)) ([d724b6b](https://github.com/vitejs/vite-plugin-react/commit/d724b6bc07a5f61e43d1a7d3cf9d87014100afb7))
* **rsc:** reuse server css resources element across renders ([#1534](https://github.com/vitejs/vite-plugin-react/issues/1534)) ([9678b48](https://github.com/vitejs/vite-plugin-react/commit/9678b48b14104a7905baebd58fd9ff88a2309c29))

### Documentation

* **rsc:** document barrel package workaround for validate-imports ([#1519](https://github.com/vitejs/vite-plugin-react/issues/1519)) ([4ffd181](https://github.com/vitejs/vite-plugin-react/commit/4ffd18147ed9396d1c370f1e20e8443336fae83a))

### Tests

* **rsc:** use Fixture type alias ([#1551](https://github.com/vitejs/vite-plugin-react/issues/1551)) ([4a72c6d](https://github.com/vitejs/vite-plugin-react/commit/4a72c6d2d9d08aa682a48077fcdd79029cae74e4))

## <small>[0.5.38](https://github.com/vitejs/vite-plugin-react/compare/plugin-rsc%400.5.37...plugin-rsc%400.5.38) (2026-10-15)</small>
### Bug Fixes

* **deps:** update react 19.3.1 ([#1509](https://github.com/vitejs/vite-plugin-react/issues/1509)) ([65a1dd5](https://github.com/vitejs/vite-plugin-react/commit/65a1dd560458ad76a6d351deadca2e388ab9fe10))
* **rsc:** skip glob dynamic import specifiers in scan build strip ([#1506](https://github.com/vitejs/vite-plugin-react/issues/1506)) ([9147ee2](https://github.com/vitejs/vite-plugin-react/commit/9147ee29827a3062497285154af4a45191f4cf76))

### Continuous Integration

* **rsc:** speed up e2e matrix with test subsets and sharding ([#1507](https://github.com/vitejs/vite-plugin-react/issues/1507)) ([00be872](https://github.com/vitejs/vite-plugin-react/commit/00be872e8ecc917f9e0f890b29967d5e70934783))

## <small>[0.5.37](https://github.com/vitejs/vite-plugin-react/compare/plugin-rsc%400.5.36...plugin-rsc%400.5.37) (2026-10-13)</small>
### Features

* **rsc:** expose closure captures in transformHoistInlineDirective meta ([#1496](https://github.com/vitejs/vite-plugin-react/issues/1496)) ([e465056](https://github.com/vitejs/vite-plugin-react/commit/e46505618d2b979cefc713c9f736f24094889536))

### Bug Fixes

* **rsc:** bind encrypted "use server" closures to their action id ([#1499](https://github.com/vitejs/vite-plugin-react/issues/1499)) ([e77496b](https://github.com/vitejs/vite-plugin-react/commit/e77496b974a59f7863c045a410e79453e16f5e82))
* **rsc:** drop Server Function source from client sourcemaps ([#1497](https://github.com/vitejs/vite-plugin-react/issues/1497)) ([6f7c8a1](https://github.com/vitejs/vite-plugin-react/commit/6f7c8a14f67f023613b6c564212ffdfbce5c4f40))
* **rsc:** keep CSS wrappers out of a trailing comment when a module has no final newline (fix [#1495](https://github.com/vitejs/vite-plugin-react/issues/1495)) ([#1494](https://github.com/vitejs/vite-plugin-react/issues/1494)) ([9a68f29](https://github.com/vitejs/vite-plugin-react/commit/9a68f295bedf8a7285d87047ece7b89f66c01247))

### Miscellaneous Chores

* **deps:** update dependency typescript to v7 ([#1422](https://github.com/vitejs/vite-plugin-react/issues/1422)) ([443be64](https://github.com/vitejs/vite-plugin-react/commit/443be648b4ea122e6535a6648040b3b0991c5d45))

### Tests

* **rsc:** remove TEST_SKIP_BUILD from e2e fixture ([#1502](https://github.com/vitejs/vite-plugin-react/issues/1502)) ([bd74d49](https://github.com/vitejs/vite-plugin-react/commit/bd74d49d812e52adf7f505f4f4db237e77a1c0f6))

## <small>[0.5.36](https://github.com/vitejs/vite-plugin-react/compare/plugin-rsc%400.5.35...plugin-rsc%400.5.36) (2026-10-07)</small>
### Bug Fixes

* **deps:** update all non-major dependencies ([#1445](https://github.com/vitejs/vite-plugin-react/issues/1445)) ([ee97d2f](https://github.com/vitejs/vite-plugin-react/commit/ee97d2f3bd25cda8f06c27366722f01aaac0201f))
* **deps:** update all non-major dependencies ([#1486](https://github.com/vitejs/vite-plugin-react/issues/1486)) ([98277e7](https://github.com/vitejs/vite-plugin-react/commit/98277e7d49fea7fa707170d2892738c8bfb5f1c0))
* **deps:** update dependency es-module-lexer to v3 ([#1455](https://github.com/vitejs/vite-plugin-react/issues/1455)) ([f4e4a48](https://github.com/vitejs/vite-plugin-react/commit/f4e4a485f63cd75398c59c059d1223a0bad18025))
* **deps:** update dependency srvx to v1 ([#1456](https://github.com/vitejs/vite-plugin-react/issues/1456)) ([a574a54](https://github.com/vitejs/vite-plugin-react/commit/a574a543844590dc06a706b303e108c530c9b7ad))
* **rsc:** finalize asset manifest after css ([#1470](https://github.com/vitejs/vite-plugin-react/issues/1470)) ([14be507](https://github.com/vitejs/vite-plugin-react/commit/14be507bc5698547e24eab79dfd819071cc697f2))
* **rsc:** resolve facade client entry with strictExecutionOrder ([#1480](https://github.com/vitejs/vite-plugin-react/issues/1480)) ([0982f02](https://github.com/vitejs/vite-plugin-react/commit/0982f0263f73270672c50e60f3fb2f06eb8f88e9))
* **rsc:** use `crossOrigin: anonymous` for css ([#1469](https://github.com/vitejs/vite-plugin-react/issues/1469)) ([9b5ca53](https://github.com/vitejs/vite-plugin-react/commit/9b5ca53bc3d4a4a7ed8c38e50cbda031d55094ab))

### Tests

* **rsc:** fix `setupIsolatedFixture` in ecosystem CI ([#1471](https://github.com/vitejs/vite-plugin-react/issues/1471)) ([fd25651](https://github.com/vitejs/vite-plugin-react/commit/fd25651a5712227e99f21d782391a32834b4d5bc))
* **rsc:** fix e2e flakes in use-cache-persistent and isolated fixture setup ([#1487](https://github.com/vitejs/vite-plugin-react/issues/1487)) ([7212f34](https://github.com/vitejs/vite-plugin-react/commit/7212f3486c987ae4bf046ff94501f80a48b90e7f))
* **rsc:** make e2e file editor async and space out writes ([#1489](https://github.com/vitejs/vite-plugin-react/issues/1489)) ([8063121](https://github.com/vitejs/vite-plugin-react/commit/806312117b2879b576a167bfa7925c533b100e3a))
* **rsc:** remove React canary checks ([#1463](https://github.com/vitejs/vite-plugin-react/issues/1463)) ([df9f995](https://github.com/vitejs/vite-plugin-react/commit/df9f9959e3df0038b3f5af1247d9ec688f4754d2))
* **rsc:** run cloudflare e2e on a copy of starter-extra ([#1488](https://github.com/vitejs/vite-plugin-react/issues/1488)) ([c714161](https://github.com/vitejs/vite-plugin-react/commit/c714161e0ac85d959933cc652b276f021912c611))
* **rsc:** wait for hydration in performance-track e2e ([#1490](https://github.com/vitejs/vite-plugin-react/issues/1490)) ([bbf45d7](https://github.com/vitejs/vite-plugin-react/commit/bbf45d7230aa0e89265729994804b32198380789))

## <small>[0.5.35](https://github.com/vitejs/vite-plugin-react/compare/plugin-rsc%400.5.34...plugin-rsc%400.5.35) (2026-09-16)</small>
### Features

* **plugin-rsc:** expose Node.js stream APIs ([#1276](https://github.com/vitejs/vite-plugin-react/issues/1276)) ([32105d5](https://github.com/vitejs/vite-plugin-react/commit/32105d54dcbc1f3c47bfc73122d9d32ad4c1b582))

### Bug Fixes

* **deps:** update all non-major dependencies ([#1375](https://github.com/vitejs/vite-plugin-react/issues/1375)) ([9ab698e](https://github.com/vitejs/vite-plugin-react/commit/9ab698eafc38ffa14861db450291ed2f6f557557))
* **deps:** update all non-major dependencies ([#1427](https://github.com/vitejs/vite-plugin-react/issues/1427)) ([fb2d6f3](https://github.com/vitejs/vite-plugin-react/commit/fb2d6f3635acbb0f3acbd0e9a914f6c620460957))
* **deps:** update all non-major dependencies ([#1433](https://github.com/vitejs/vite-plugin-react/issues/1433)) ([61006e6](https://github.com/vitejs/vite-plugin-react/commit/61006e6f52124821c24121a78712f7162ae36f5b))
* **deps:** update all non-major dependencies ([#1442](https://github.com/vitejs/vite-plugin-react/issues/1442)) ([55895a4](https://github.com/vitejs/vite-plugin-react/commit/55895a46a7bbed75f9a39a538d717f9207936bdc))
* **deps:** update dependency magic-string to v1 ([#1443](https://github.com/vitejs/vite-plugin-react/issues/1443)) ([c9eba3e](https://github.com/vitejs/vite-plugin-react/commit/c9eba3e76ab2bfa9adcb8b69f9b165e5b4261cd0))
* **deps:** update dependency strip-literal to v4 ([#1457](https://github.com/vitejs/vite-plugin-react/issues/1457)) ([9657ea1](https://github.com/vitejs/vite-plugin-react/commit/9657ea16b81e413421e864657598202bcb4b8a93))
* **deps:** update react-related dependencies ([#1452](https://github.com/vitejs/vite-plugin-react/issues/1452)) ([61b650f](https://github.com/vitejs/vite-plugin-react/commit/61b650fe93c3fe30d79aa8615199cdcb0a2594f4))

### Miscellaneous Chores

* **deps:** update dependency @types/react-dom to ^19.2.5 ([#1432](https://github.com/vitejs/vite-plugin-react/issues/1432)) ([e7c2b6d](https://github.com/vitejs/vite-plugin-react/commit/e7c2b6d2fe406b5d8fdf06ca0a761ea289fa4fec))
* **deps:** update dependency @types/react-dom to ^19.2.7 ([#1444](https://github.com/vitejs/vite-plugin-react/issues/1444)) ([f135533](https://github.com/vitejs/vite-plugin-react/commit/f135533ea918e8c5a548bd3af6e4cfb38e9bffe4))
* **deps:** update tsdown to v0.23 ([#1451](https://github.com/vitejs/vite-plugin-react/issues/1451)) ([736efe2](https://github.com/vitejs/vite-plugin-react/commit/736efe2f004002abee693a44b405e70699432ecd))

### Code Refactoring

* **rsc:** replace utils package ([#1454](https://github.com/vitejs/vite-plugin-react/issues/1454)) ([389897e](https://github.com/vitejs/vite-plugin-react/commit/389897ed62ea16484ffa815b05c0169492a8dd18))

### Tests

* **rsc:** copy `use cache/server` mixed directive handling to `examples/use-cache-persistent` ([#1417](https://github.com/vitejs/vite-plugin-react/issues/1417)) ([523e45b](https://github.com/vitejs/vite-plugin-react/commit/523e45b8129219867383b2b25eb5fdbec30bbfc9))

## <small>[0.5.34](https://github.com/vitejs/vite-plugin-react/compare/plugin-rsc%400.5.33...plugin-rsc%400.5.34) (2026-08-07)</small>
### Features

* **rsc:** support inline `"use cache"` exports in file-level `"use server"` modules and vice versa ([#1415](https://github.com/vitejs/vite-plugin-react/issues/1415)) ([5626b31](https://github.com/vitejs/vite-plugin-react/commit/5626b31c1e1ce5b92cd8158585dee94cecd754c5))
* **rsc:** support inline directive methods ([#1413](https://github.com/vitejs/vite-plugin-react/issues/1413)) ([40300f1](https://github.com/vitejs/vite-plugin-react/commit/40300f14babdce9bd86386b48777633927f26652))

### Documentation

* **rsc:** document use cache examples ([#1407](https://github.com/vitejs/vite-plugin-react/issues/1407)) ([4b0e3c7](https://github.com/vitejs/vite-plugin-react/commit/4b0e3c720ab5877ac6eb8aeb1f59f69a0bb50e43))

### Miscellaneous Chores

* **rsc:** clarify use cache example ([#1410](https://github.com/vitejs/vite-plugin-react/issues/1410)) ([fa4dba4](https://github.com/vitejs/vite-plugin-react/commit/fa4dba4b18b96370705568929c07647f0d003428))

### Tests

* **rsc:** add persistent use cache example ([#1411](https://github.com/vitejs/vite-plugin-react/issues/1411)) ([fc7ace5](https://github.com/vitejs/vite-plugin-react/commit/fc7ace5f6cddc7163df491a7a91f06b6430b8ce4))

## <small>[0.5.33](https://github.com/vitejs/vite-plugin-react/compare/plugin-rsc%400.5.32...plugin-rsc%400.5.33) (2026-08-06)</small>
### Features

* **rsc:** add ability to access client entry URL from ssr environment and deprecate `loadBootstrapScriptContent` ([#1360](https://github.com/vitejs/vite-plugin-react/issues/1360)) ([c2e0273](https://github.com/vitejs/vite-plugin-react/commit/c2e0273b3f526457bddc2e014e3c86989a44e82d))
* **rsc:** allow `transformWrapExport` filter by node ast ([#1385](https://github.com/vitejs/vite-plugin-react/issues/1385)) ([64ae63c](https://github.com/vitejs/vite-plugin-react/commit/64ae63c9d7ebc8d27f6c32945d71cf4b2467dfda))
* **rsc:** allow proxy export filter by node ast ([#1397](https://github.com/vitejs/vite-plugin-react/issues/1397)) ([2fee299](https://github.com/vitejs/vite-plugin-react/commit/2fee2990f858a52d8eca04377b169314575b422c))
* **rsc:** provide ast node value metadata in `transformHoistInlineDirective` + update example to exclude undeclared caller arguments for use cache cache keys (inline directive) ([#1404](https://github.com/vitejs/vite-plugin-react/issues/1404)) ([cd829da](https://github.com/vitejs/vite-plugin-react/commit/cd829da0470478e798e9997947ddc484f0b9c525))
* **rsc:** support hoisting with runtime wrapper in `transformHoistInlineDirective` + add callable `use cache` example ([#1330](https://github.com/vitejs/vite-plugin-react/issues/1330)) ([0f45d15](https://github.com/vitejs/vite-plugin-react/commit/0f45d156529b7e9f800989cc11b6ca68e5d7012d))

### Bug Fixes

* **rsc:** align transform API types with Vite AST ([#1351](https://github.com/vitejs/vite-plugin-react/issues/1351)) ([2906fbf](https://github.com/vitejs/vite-plugin-react/commit/2906fbf1a2e031f08897e21025a5564ea8177b0c))
* **rsc:** avoid rewriting filtered exports in `transformWrapExport` ([#1387](https://github.com/vitejs/vite-plugin-react/issues/1387)) ([fba021f](https://github.com/vitejs/vite-plugin-react/commit/fba021fe203b198402f6784b8259db077cbecec1))
* **rsc:** reject static non-function exports for `use server` file ([#1383](https://github.com/vitejs/vite-plugin-react/issues/1383)) ([c046a90](https://github.com/vitejs/vite-plugin-react/commit/c046a90d671501f5c01d3fe488b5f86310f86c33))
* **rsc:** reject uninitialized export in `use server` file ([#1384](https://github.com/vitejs/vite-plugin-react/issues/1384)) ([96f3cdd](https://github.com/vitejs/vite-plugin-react/commit/96f3cdd807adf9c0c67c0ad5e8f7aa8876ddfaa6))
* **rsc:** treat strings as directives only at the top ([#1396](https://github.com/vitejs/vite-plugin-react/issues/1396)) ([fcb0ca5](https://github.com/vitejs/vite-plugin-react/commit/fcb0ca5273ce7cdda9958a3d16849388dc705fef))
* **rsc:** use module export effect transform for `use server` file directive ([#1355](https://github.com/vitejs/vite-plugin-react/issues/1355)) ([640d7d7](https://github.com/vitejs/vite-plugin-react/commit/640d7d7061d66c88b969c771fdac893971fd21dc))

### Documentation

* **rsc:** prefer `/rsc/server` and `/rsc/client` entry points over `/rsc` ([#1345](https://github.com/vitejs/vite-plugin-react/issues/1345)) ([8d4b7f2](https://github.com/vitejs/vite-plugin-react/commit/8d4b7f228304a34b7fa47bc99e70688d59051570))

### Miscellaneous Chores

* **deps:** update react-related dependencies ([#1374](https://github.com/vitejs/vite-plugin-react/issues/1374)) ([ad9d77c](https://github.com/vitejs/vite-plugin-react/commit/ad9d77ccd77e60069805266a989157c38b8b189e))
* **rsc:** add `use cache` example with closure encryption ([#1398](https://github.com/vitejs/vite-plugin-react/issues/1398)) ([f97d959](https://github.com/vitejs/vite-plugin-react/commit/f97d9593f68b71d9c75970e7ca6e4caeb5806ddf))
* **rsc:** add action request routing example with cross-environment server reference module reachability ([#1341](https://github.com/vitejs/vite-plugin-react/issues/1341)) ([b8c9264](https://github.com/vitejs/vite-plugin-react/commit/b8c9264fe3bec509f64297e14fc0780417acf697))
* **rsc:** align example framework baseline ([#1344](https://github.com/vitejs/vite-plugin-react/issues/1344)) ([317f769](https://github.com/vitejs/vite-plugin-react/commit/317f7694b4e8eae26042892b3298924196134a6e))
* **rsc:** remove stale source map todo in `transformServerActionServer` ([#1354](https://github.com/vitejs/vite-plugin-react/issues/1354)) ([88f7f0c](https://github.com/vitejs/vite-plugin-react/commit/88f7f0c34b1ad9d94c2c54510599bfe2aa5cd7c8))
* **rsc:** update action reachability example to validate progressive form action ([#1364](https://github.com/vitejs/vite-plugin-react/issues/1364)) ([793a994](https://github.com/vitejs/vite-plugin-react/commit/793a994c10edc3339a710819294acb645c739c9e))
* **rsc:** update example to exclude undeclared caller arguments for `use cache` cache keys (file directive only) ([#1401](https://github.com/vitejs/vite-plugin-react/issues/1401)) ([b0521cc](https://github.com/vitejs/vite-plugin-react/commit/b0521ccd36c990997ae508a4b479a89c0490ac7c))

### Code Refactoring

* **rsc:** extract module export scan ([#1373](https://github.com/vitejs/vite-plugin-react/issues/1373)) ([69d6f7b](https://github.com/vitejs/vite-plugin-react/commit/69d6f7b6dc05fd9a12049bb65f9602663a9e71b4))
* **rsc:** name transform option and result types ([#1405](https://github.com/vitejs/vite-plugin-react/issues/1405)) ([d0bf90c](https://github.com/vitejs/vite-plugin-react/commit/d0bf90c563b01569a006c29907ace99ab2fe8ad1))
* **rsc:** rename module export scan ([#1379](https://github.com/vitejs/vite-plugin-react/issues/1379)) ([0e5ce3e](https://github.com/vitejs/vite-plugin-react/commit/0e5ce3efb17c77a7e16046afa480ec75661a96a4))
* **rsc:** simplify declaration export metadata ([#1388](https://github.com/vitejs/vite-plugin-react/issues/1388)) ([25a5e89](https://github.com/vitejs/vite-plugin-react/commit/25a5e89d331ac884c9188e9c367f795aceaeee9c))

### Tests

* **rsc:** add e2e for react source map features ([#1358](https://github.com/vitejs/vite-plugin-react/issues/1358)) ([9db4976](https://github.com/vitejs/vite-plugin-react/commit/9db4976a9f30e89205d327b9e951a0a1d4912fe5))
* **rsc:** add readable source map snapshots ([#1368](https://github.com/vitejs/vite-plugin-react/issues/1368)) ([c185eaa](https://github.com/vitejs/vite-plugin-react/commit/c185eaabe5147b3bc530e254bfe1ad97f8729a67))
* **rsc:** add test case for `use cache` form action cache hits after hydrated reload ([#1402](https://github.com/vitejs/vite-plugin-react/issues/1402)) ([d10e2ae](https://github.com/vitejs/vite-plugin-react/commit/d10e2ae64152375bd247fc173dc8679a6e7d0240))
* **rsc:** add transform source map fixtures ([#1365](https://github.com/vitejs/vite-plugin-react/issues/1365)) ([7f0d3c3](https://github.com/vitejs/vite-plugin-react/commit/7f0d3c3ef88a2ebb9703e75fe14b102360ede24f))
* **rsc:** decrypt cache captures once in `use cache` example ([#1403](https://github.com/vitejs/vite-plugin-react/issues/1403)) ([42ce5d4](https://github.com/vitejs/vite-plugin-react/commit/42ce5d4673a6bcbd903d33b265d670c302905102))
* **rsc:** fail fast when fixture server exits ([#1367](https://github.com/vitejs/vite-plugin-react/issues/1367)) ([9cb1fda](https://github.com/vitejs/vite-plugin-react/commit/9cb1fda228fcac5af787d527ec685aaf051ef77f))
* **rsc:** invoke re-exported server reference ([#1376](https://github.com/vitejs/vite-plugin-react/issues/1376)) ([001fe79](https://github.com/vitejs/vite-plugin-react/commit/001fe79cd0503d6210cb78a53b13edd45fdb8f92))
* **rsc:** migrate hoist output fixtures ([#1406](https://github.com/vitejs/vite-plugin-react/issues/1406)) ([c5683a6](https://github.com/vitejs/vite-plugin-react/commit/c5683a6005fd7d81ff82318100c0be77bd3fdff6))
* **rsc:** migrate transform output fixtures ([#1399](https://github.com/vitejs/vite-plugin-react/issues/1399)) ([e208d99](https://github.com/vitejs/vite-plugin-react/commit/e208d994288de929705454181f48f1c74948c732))
* **rsc:** test `use server` transform function name preservation ([#1366](https://github.com/vitejs/vite-plugin-react/issues/1366)) ([8a4439a](https://github.com/vitejs/vite-plugin-react/commit/8a4439a9239967e2b9d0b993c218a4e326e5b568))
* **rsc:** verify server action closure encryption ([#1400](https://github.com/vitejs/vite-plugin-react/issues/1400)) ([8629f28](https://github.com/vitejs/vite-plugin-react/commit/8629f28baca23911ec17c6c7b56d743cb77aa684))

### Continuous Integration

* setup PR-driven release ([#1357](https://github.com/vitejs/vite-plugin-react/issues/1357)) ([84d5865](https://github.com/vitejs/vite-plugin-react/commit/84d5865e7e2390ddc01bf1c3c1b6e5c04fc70bb6))

## <small>[0.5.32](https://github.com/vitejs/vite-plugin-react/compare/plugin-rsc%400.5.31...plugin-rsc%400.5.32) (2026-07-28)</small>
### Bug Fixes

* **rsc:** preserve server reference metadata compatibility ([#1340](https://github.com/vitejs/vite-plugin-react/issues/1340)) ([54f38e0](https://github.com/vitejs/vite-plugin-react/commit/54f38e0c471d6defbd9945e1cfbd96c53ff56107))

## <small>[0.5.31](https://github.com/vitejs/vite-plugin-react/compare/plugin-rsc%400.5.30...plugin-rsc%400.5.31) (2026-07-28)</small>
### Features

* **rsc:** ability to register server function via plugins ([#1310](https://github.com/vitejs/vite-plugin-react/issues/1310)) ([31cdbb8](https://github.com/vitejs/vite-plugin-react/commit/31cdbb82219b6b637eee338a3492f735c78116bf))

### Bug Fixes

* **deps:** update all non-major dependencies ([#1327](https://github.com/vitejs/vite-plugin-react/issues/1327)) ([a00a9f8](https://github.com/vitejs/vite-plugin-react/commit/a00a9f8240d5a7bb4062ee2a5bac68ea4f0defa6))
* **deps:** update dependency react-router to v8 [security] ([#1328](https://github.com/vitejs/vite-plugin-react/issues/1328)) ([4560c61](https://github.com/vitejs/vite-plugin-react/commit/4560c61d216a6ca975df5bb7c0194b969300f0be))
* **rsc:** correct `keepUseClientProxy` option typo ([#1325](https://github.com/vitejs/vite-plugin-react/issues/1325)) ([6225dc9](https://github.com/vitejs/vite-plugin-react/commit/6225dc9bc7ac4a32a0af45020ac39b6929d91728))
* **rsc:** ignore root resolution errors in `rsc:virtual-client-package` ([#1309](https://github.com/vitejs/vite-plugin-react/issues/1309)) ([d432264](https://github.com/vitejs/vite-plugin-react/commit/d432264bae31cc8e62a9d580420c08c484b1c618))

### Documentation

* replace `tsc-dev` with `tsc` in agents instruction so they won't get stuck ([#1324](https://github.com/vitejs/vite-plugin-react/issues/1324)) ([036ae00](https://github.com/vitejs/vite-plugin-react/commit/036ae00d4b9465c2685b6fda2468e640840bbf25))
* **rsc:** document `/react/*` entries and update examples list ([#1311](https://github.com/vitejs/vite-plugin-react/issues/1311)) ([bd417ef](https://github.com/vitejs/vite-plugin-react/commit/bd417ef50d2ee4e58249cc8650925f19c74cdcc3))

### Miscellaneous Chores

* **rsc:** align performance track payload with starter ([#1321](https://github.com/vitejs/vite-plugin-react/issues/1321)) ([dfc36c4](https://github.com/vitejs/vite-plugin-react/commit/dfc36c4c1467c95201d42a2b6869289947bf4300))
* **rsc:** explain inline hoist transform with comments ([#1331](https://github.com/vitejs/vite-plugin-react/issues/1331)) ([7a16ffe](https://github.com/vitejs/vite-plugin-react/commit/7a16ffe904d982e613be7c1916ab8851b3c2933a))
* **rsc:** fix internal and example typos ([#1318](https://github.com/vitejs/vite-plugin-react/issues/1318)) ([b14ed96](https://github.com/vitejs/vite-plugin-react/commit/b14ed969697db1c1a4c07348a9420b1f873d9aac))
* **rsc:** split use cache into dedicated example ([#1312](https://github.com/vitejs/vite-plugin-react/issues/1312)) ([713fed1](https://github.com/vitejs/vite-plugin-react/commit/713fed1a34fc051637c02994874f8ee67c4ca426))
* **rsc:** update Tailwind and remove HMR workaround ([#1329](https://github.com/vitejs/vite-plugin-react/issues/1329)) ([28f6637](https://github.com/vitejs/vite-plugin-react/commit/28f66372d91df0bdf62b59be15f58e0b3b8548e2))

### Code Refactoring

* **rsc:** normalize return value of `transformServerActionServer` ([#1313](https://github.com/vitejs/vite-plugin-react/issues/1313)) ([bc5ca14](https://github.com/vitejs/vite-plugin-react/commit/bc5ca14884a19794819ceb11df19258e8757af92))

### Tests

* **rsc:** unskip performance track test in canary CI ([#1308](https://github.com/vitejs/vite-plugin-react/issues/1308)) ([cd6c50f](https://github.com/vitejs/vite-plugin-react/commit/cd6c50f012aeba93a7a6f1563091535ce43a1ba9))

### Continuous Integration

* **rsc:** setup PR-driven releases ([#1334](https://github.com/vitejs/vite-plugin-react/issues/1334)) ([5174773](https://github.com/vitejs/vite-plugin-react/commit/5174773df61c7d851e9d356e3300d08df1383ff3))

## <small>[0.5.30](https://github.com/vitejs/vite-plugin-react/compare/plugin-rsc%400.5.29...plugin-rsc%400.5.30) (2026-07-23)</small>
### Bug Fixes

* **rsc:** keep client HMR for client modules co-located with rsc-graph code ([#1248](https://github.com/vitejs/vite-plugin-react/issues/1248)) ([f0e27eb](https://github.com/vitejs/vite-plugin-react/commit/f0e27eb481f4c52870e3bea62408980b74660fb9))
* **rsc:** pass root importer explicitly instead of `undefined` for `this.resolve` in `rsc:virtual-client-package`  ([#1295](https://github.com/vitejs/vite-plugin-react/issues/1295)) ([372a0e7](https://github.com/vitejs/vite-plugin-react/commit/372a0e7293a9887efc63f23636946eb640f606ad))

### Documentation

* **rsc:** clarify PPR render passes ([#1305](https://github.com/vitejs/vite-plugin-react/issues/1305)) ([a3a6cf7](https://github.com/vitejs/vite-plugin-react/commit/a3a6cf72b3af1fc5c7e6a85cd68a2f68be3b7879))

### Miscellaneous Chores

* **rsc:** add performance track example ([#1304](https://github.com/vitejs/vite-plugin-react/issues/1304)) ([3cad164](https://github.com/vitejs/vite-plugin-react/commit/3cad1646f44e357a24b1e1c2b3f2517bbb7e7e70))

## <small>[0.5.29](https://github.com/vitejs/vite-plugin-react/compare/plugin-rsc%400.5.28...plugin-rsc%400.5.29) (2026-07-22)</small>
### Features

* **rsc:** expose static API and add PPR example ([#1285](https://github.com/vitejs/vite-plugin-react/issues/1285)) ([8b785f6](https://github.com/vitejs/vite-plugin-react/commit/8b785f6e5c4658996f2707fde8fa85bb478cbc38))

### Bug Fixes

* **deps:** update react 19.2.8 ([#1298](https://github.com/vitejs/vite-plugin-react/issues/1298)) ([98b32d4](https://github.com/vitejs/vite-plugin-react/commit/98b32d47a3f2517d52e8a51d8e28ff2ed13678a2))

### Miscellaneous Chores

* **rsc:** rework testing guidance ([#1293](https://github.com/vitejs/vite-plugin-react/issues/1293)) ([5954659](https://github.com/vitejs/vite-plugin-react/commit/59546596a308f04d5fb1a29fd11b5d386be003ae))

## <small>[0.5.28](https://github.com/vitejs/vite-plugin-react/compare/plugin-rsc%400.5.27...plugin-rsc%400.5.28) (2026-07-17)</small>
### Features

* **rsc:** ability to not load server reference module during `createFromReadableStream` on `rsc` environment ([#1289](https://github.com/vitejs/vite-plugin-react/issues/1289)) ([a3690f3](https://github.com/vitejs/vite-plugin-react/commit/a3690f37480b43d63366272b57f9bac0d2377c3b))
* **rsc:** split server and client runtimes ([#1252](https://github.com/vitejs/vite-plugin-react/issues/1252)) ([61637cf](https://github.com/vitejs/vite-plugin-react/commit/61637cf21c2b485452c930579c90832de6f65abc))

### Bug Fixes

* **deps:** update all non-major dependencies ([#1241](https://github.com/vitejs/vite-plugin-react/issues/1241)) ([cd80f0f](https://github.com/vitejs/vite-plugin-react/commit/cd80f0f7b2b750f6e8f719f9c3dbe4f22ddd94db))
* **deps:** update all non-major dependencies ([#1249](https://github.com/vitejs/vite-plugin-react/issues/1249)) ([889efb0](https://github.com/vitejs/vite-plugin-react/commit/889efb02cdc4ec978a5e177a37e0213cfded38a4))
* **deps:** update all non-major dependencies ([#1282](https://github.com/vitejs/vite-plugin-react/issues/1282)) ([f09ea01](https://github.com/vitejs/vite-plugin-react/commit/f09ea01b0b66a4900c3e42cef2aa0147e78b097c))
* **deps:** update react-related dependencies ([#1245](https://github.com/vitejs/vite-plugin-react/issues/1245)) ([3cc33a7](https://github.com/vitejs/vite-plugin-react/commit/3cc33a703636b558a1c1c99e787ddc6bd64aab2d))
* **plugin-rsc:** expose `encodeFormAction` option type and re-export `encodeReply` and `createTemporaryReferenceSet` from ssr ([#1280](https://github.com/vitejs/vite-plugin-react/issues/1280)) ([85095b5](https://github.com/vitejs/vite-plugin-react/commit/85095b5299447dda98b0edc428d84795540933f9))
* **rsc:** fix `transformWrapExport ` with `filter` and `rejectNonAsyncFunction` ([#1254](https://github.com/vitejs/vite-plugin-react/issues/1254)) ([24d6376](https://github.com/vitejs/vite-plugin-react/commit/24d63766cc77419b9f4d95b2564252470604f44f))
* **rsc:** fix transitive dep as client boundary by bailing out client package virtual ([#1277](https://github.com/vitejs/vite-plugin-react/issues/1277)) ([85814bf](https://github.com/vitejs/vite-plugin-react/commit/85814bf2bf9d7e92ff4027da6762c01dfacb1276))
* **rsc:** lower client reference preload priority ([#1264](https://github.com/vitejs/vite-plugin-react/issues/1264)) ([8469321](https://github.com/vitejs/vite-plugin-react/commit/84693214ef8cccc3357561fe4654f401a30dab62))

### Documentation

* **plugin-rsc:** align runtime API descriptions ([#1286](https://github.com/vitejs/vite-plugin-react/issues/1286)) ([2bed52c](https://github.com/vitejs/vite-plugin-react/commit/2bed52cbefd156e3b8d4a3dd83a5840e94e30176))

### Miscellaneous Chores

* **deps:** update dependency vite-dev-rpc to v2 ([#1210](https://github.com/vitejs/vite-plugin-react/issues/1210)) ([eed2acb](https://github.com/vitejs/vite-plugin-react/commit/eed2acb9cadda22ef6826df49ac76604ddfbf9f7))
* **plugin-rsc:** explain preserved reference validation ([#1291](https://github.com/vitejs/vite-plugin-react/issues/1291)) ([0f5348d](https://github.com/vitejs/vite-plugin-react/commit/0f5348d1a80f9753b1e71c7ac8d3953dc3dc9b3f))
* **rsc:** fix typo in type name ([#1275](https://github.com/vitejs/vite-plugin-react/issues/1275)) ([c1d0a7c](https://github.com/vitejs/vite-plugin-react/commit/c1d0a7cd76bb83d896c789417da1978bd0537502))
* **rsc:** remove obsolete research documentation ([#1288](https://github.com/vitejs/vite-plugin-react/issues/1288)) ([f098083](https://github.com/vitejs/vite-plugin-react/commit/f098083b8d858ab755237f51cb31784247d147f3))

### Code Refactoring

* **rsc:** align SSG browser entry ([#1287](https://github.com/vitejs/vite-plugin-react/issues/1287)) ([83e3448](https://github.com/vitejs/vite-plugin-react/commit/83e344870da83789471026adb94834265a7d578f))

## <small>[0.5.27](https://github.com/vitejs/vite-plugin-react/compare/plugin-rsc@0.5.26...plugin-rsc@0.5.27) (2026-06-01)</small>
### Features

* use carets for rolldown versions ([#1216](https://github.com/vitejs/vite-plugin-react/issues/1216)) ([3bd1f08](https://github.com/vitejs/vite-plugin-react/commit/3bd1f08ae0b82ee0e96feb2ff265e61c6fe74b54))

### Bug Fixes

* **deps:** update all non-major dependencies ([#1218](https://github.com/vitejs/vite-plugin-react/issues/1218)) ([2b8df67](https://github.com/vitejs/vite-plugin-react/commit/2b8df67323265d1ff5ddf47b2db9ab0b9de5c688))
* **deps:** update all non-major dependencies ([#1227](https://github.com/vitejs/vite-plugin-react/issues/1227)) ([e38acca](https://github.com/vitejs/vite-plugin-react/commit/e38accafea0c7c84f7fc72fd69d9cec731fa7600))
* **rsc:** handle `export *` re-exports in `use client` and `use server` modules ([#1234](https://github.com/vitejs/vite-plugin-react/issues/1234)) ([dd94ec6](https://github.com/vitejs/vite-plugin-react/commit/dd94ec627855e7cb8a43d5145d496ee3e89f67f3))
* **rsc:** handle conflict names from `export *` in `use client` and `use server` modules ([#1239](https://github.com/vitejs/vite-plugin-react/issues/1239)) ([d618f63](https://github.com/vitejs/vite-plugin-react/commit/d618f632c39ff5a4edd67c83074f3d9e2d682100))

### Miscellaneous Chores

* **deps:** update dependency @types/react to ^19.2.15 ([#1236](https://github.com/vitejs/vite-plugin-react/issues/1236)) ([40dff34](https://github.com/vitejs/vite-plugin-react/commit/40dff34be3881181ac37148e2940fa9f75ada5c1))

## <small>[0.5.26](https://github.com/vitejs/vite-plugin-react/compare/plugin-rsc@0.5.25...plugin-rsc@0.5.26) (2026-05-07)</small>
### Bug Fixes

* **deps:** update all non-major dependencies ([#1201](https://github.com/vitejs/vite-plugin-react/issues/1201)) ([152e549](https://github.com/vitejs/vite-plugin-react/commit/152e549ec91b838b4eaa3cecaa8471f8ae42c0ec))
* **deps:** update all non-major dependencies ([#1209](https://github.com/vitejs/vite-plugin-react/issues/1209)) ([a4296ad](https://github.com/vitejs/vite-plugin-react/commit/a4296ad2995a8d493528b8d5450a1209de2943cb))
* **deps:** update react 19.2.6 ([#1211](https://github.com/vitejs/vite-plugin-react/issues/1211)) ([8fa9619](https://github.com/vitejs/vite-plugin-react/commit/8fa9619e1b1f51b079f4c1df6bcf076dcafc5aed))

### Tests

* **rsc:** add starter-extra and enhance css tests ([#1202](https://github.com/vitejs/vite-plugin-react/issues/1202)) ([bb42093](https://github.com/vitejs/vite-plugin-react/commit/bb420932a4bc1d75ce174f134617880ef851daad))
## <small>[0.5.25](https://github.com/vitejs/vite-plugin-react/compare/plugin-rsc@0.5.24...plugin-rsc@0.5.25) (2026-04-27)</small>
### Bug Fixes

* **deps:** update all non-major dependencies ([#1196](https://github.com/vitejs/vite-plugin-react/issues/1196)) ([323ccd7](https://github.com/vitejs/vite-plugin-react/commit/323ccd72576be636b50baa7d9ce816cc94d5991e))
* **rsc:** fix server css hmr with `cssLinkPrecedence: false` ([#1188](https://github.com/vitejs/vite-plugin-react/issues/1188)) ([f4647c4](https://github.com/vitejs/vite-plugin-react/commit/f4647c49afbb9247b2526c90efef7465ba74094f))
* **rsc:** include bundled server CSS when cssCodeSplit is false ([#1192](https://github.com/vitejs/vite-plugin-react/issues/1192)) ([2845b9f](https://github.com/vitejs/vite-plugin-react/commit/2845b9ff024c0958f30b923f9fef3920f731ecd8))

### Miscellaneous Chores

* **deps:** update vite 8.0.10 ([#1198](https://github.com/vitejs/vite-plugin-react/issues/1198)) ([a7506e1](https://github.com/vitejs/vite-plugin-react/commit/a7506e105df00cdadc58c0aecc4512d8cfdd9765))

### Tests

* assert new minified error message on react canary ([#1199](https://github.com/vitejs/vite-plugin-react/issues/1199)) ([cbac17c](https://github.com/vitejs/vite-plugin-react/commit/cbac17c265b0c3755c0cec89746629e066ad484c))

## <small>[0.5.24](https://github.com/vitejs/vite-plugin-react/compare/plugin-rsc@0.5.23...plugin-rsc@0.5.24) (2026-04-13)</small>
### Bug Fixes

* **deps:** update all non-major dependencies ([#1184](https://github.com/vitejs/vite-plugin-react/issues/1184)) ([02cff2a](https://github.com/vitejs/vite-plugin-react/commit/02cff2a0cf5c7e9792b1612baa380228f5e4d3c1))
* **rsc:** preserve `*` for generators ([#1183](https://github.com/vitejs/vite-plugin-react/issues/1183)) ([0df3060](https://github.com/vitejs/vite-plugin-react/commit/0df3060cf611ef8d0e45ce003652c2b80dc46174))

## <small>[0.5.23](https://github.com/vitejs/vite-plugin-react/compare/plugin-rsc@0.5.22...plugin-rsc@0.5.23) (2026-04-08)</small>
### Bug Fixes

* **deps:** update react 19.2.5 ([#1181](https://github.com/vitejs/vite-plugin-react/issues/1181)) ([4b9c890](https://github.com/vitejs/vite-plugin-react/commit/4b9c890cdb21078ac45a86873b24f7e8613b8526))

### Miscellaneous Chores

* **deps:** update dependency typescript to v6 ([#1174](https://github.com/vitejs/vite-plugin-react/issues/1174)) ([a180385](https://github.com/vitejs/vite-plugin-react/commit/a180385d9aae372052b3f1626e9cc0fbedb64616))
* **rsc:** fix misleading changelog ([#1177](https://github.com/vitejs/vite-plugin-react/issues/1177)) ([8bd768c](https://github.com/vitejs/vite-plugin-react/commit/8bd768c6c5d7b0370b2778c3d1653375058e4ba0))

### Tests

* **rsc:** add hoist fixture coverage ([#1175](https://github.com/vitejs/vite-plugin-react/issues/1175)) ([4468e46](https://github.com/vitejs/vite-plugin-react/commit/4468e4639e145b985eb132343539846c331ebb7b))
* **rsc:** e2e for server action closure member binding ([#1178](https://github.com/vitejs/vite-plugin-react/issues/1178)) ([7ebccc5](https://github.com/vitejs/vite-plugin-react/commit/7ebccc598483679f5e9c125729d2b1aa046de489))

## <small>[0.5.22](https://github.com/vitejs/vite-plugin-react/compare/plugin-rsc@0.5.21...plugin-rsc@0.5.22) (2026-04-06)</small>

### Features

* **rsc:** bind accessed member expression value for `use server` closure ([#1172](https://github.com/vitejs/vite-plugin-react/issues/1172)) ([2c4b500](https://github.com/vitejs/vite-plugin-react/commit/2c4b500679dd77a8dca1c4a63a59c88d2cdb7516))
* **rsc:** provide types for RSC API options ([#1154](https://github.com/vitejs/vite-plugin-react/issues/1154)) ([e74a199](https://github.com/vitejs/vite-plugin-react/commit/e74a199ce1dd6b8818950cc81ca31e21e7a92f38))

### Bug Fixes

* **rsc:** align export async function checks ([#1169](https://github.com/vitejs/vite-plugin-react/issues/1169)) ([14d8889](https://github.com/vitejs/vite-plugin-react/commit/14d8889ee8f4fca9ebea9b27a2e909c5de07e485))
* **rsc:** handle shadowing for `use server` variable binding ([#1170](https://github.com/vitejs/vite-plugin-react/issues/1170)) ([623eadf](https://github.com/vitejs/vite-plugin-react/commit/623eadfa7f90dfe152a9240c483d8542d189c292))
* **deps:** update all non-major dependencies ([#1127](https://github.com/vitejs/vite-plugin-react/issues/1127)) ([f01b30c](https://github.com/vitejs/vite-plugin-react/commit/f01b30cd09ea3bf758993aaa29fda7f588f76ab9))
* **deps:** update all non-major dependencies ([#1140](https://github.com/vitejs/vite-plugin-react/issues/1140)) ([f812135](https://github.com/vitejs/vite-plugin-react/commit/f812135f84907947406cab5913b6d868685db585))
* **deps:** update all non-major dependencies ([#1149](https://github.com/vitejs/vite-plugin-react/issues/1149)) ([87e505b](https://github.com/vitejs/vite-plugin-react/commit/87e505bedaa60bf3f061cb0d4ecd0cdc550b5567))
* **deps:** update all non-major dependencies ([#1159](https://github.com/vitejs/vite-plugin-react/issues/1159)) ([10d4c7f](https://github.com/vitejs/vite-plugin-react/commit/10d4c7f890b7f0da65b96a93a984841eedddbdc2))
* **deps:** update all non-major dependencies ([#1168](https://github.com/vitejs/vite-plugin-react/issues/1168)) ([c8fc4c6](https://github.com/vitejs/vite-plugin-react/commit/c8fc4c682d1c1716d385a28629025f0bbc5fdb3d))
* **deps:** update all non-major dependencies ([#1173](https://github.com/vitejs/vite-plugin-react/issues/1173)) ([9bfb1a7](https://github.com/vitejs/vite-plugin-react/commit/9bfb1a7b48d7f21fc51d002c630026b1dad21acc))

### Miscellaneous Chores

* **rsc:** switch Cloudflare examples from `nodejs_als` to `nodejs_compat` ([#1131](https://github.com/vitejs/vite-plugin-react/issues/1131)) ([e40dbec](https://github.com/vitejs/vite-plugin-react/commit/e40dbec41bb26760532482324ccc2beb286dc1c5))
* **deps:** update tailwindcss with rsc hmr workaround ([#1130](https://github.com/vitejs/vite-plugin-react/issues/1130)) ([93acc26](https://github.com/vitejs/vite-plugin-react/commit/93acc26bed6933e9b8780531a291588fb5b99e54))

### Tests

* **rsc:** add e2e test for custom root via CLI argument ([#1134](https://github.com/vitejs/vite-plugin-react/issues/1134)) ([28665e1](https://github.com/vitejs/vite-plugin-react/commit/28665e1885ae1cf3b2c1094a0368cc5ebc0abb2f))

## <small>[0.5.21](https://github.com/vitejs/vite-plugin-react/compare/plugin-rsc@0.5.20...plugin-rsc@0.5.21) (2026-02-26)</small>
### Bug Fixes

* **deps:** update all non-major dependencies ([#1115](https://github.com/vitejs/vite-plugin-react/issues/1115)) ([377cfda](https://github.com/vitejs/vite-plugin-react/commit/377cfda1f14e076e096029ee50b7fa4c318a3ac0))
* **rsc:** exclude react 3rd party libs from server optimizeDeps ([#1119](https://github.com/vitejs/vite-plugin-react/issues/1119)) ([580788d](https://github.com/vitejs/vite-plugin-react/commit/580788d6334538d27cede9667872212af9bed82c))

### Miscellaneous Chores

* **rsc:** update starter-cf-single to remove `serverHandler: false` ([#1113](https://github.com/vitejs/vite-plugin-react/issues/1113)) ([0a15886](https://github.com/vitejs/vite-plugin-react/commit/0a158860f75bb4152bc7fdf4bf487a138a1f7f71))

## <small>[0.5.20](https://github.com/vitejs/vite-plugin-react/compare/plugin-rsc@0.5.19...plugin-rsc@0.5.20) (2026-02-17)</small>
### Bug Fixes

* **deps:** update all non-major dependencies ([#1103](https://github.com/vitejs/vite-plugin-react/issues/1103)) ([12ffadc](https://github.com/vitejs/vite-plugin-react/commit/12ffadcd9afdb19a703ffddb3d3cc961178066c4))
* **deps:** update all non-major dependencies ([#1110](https://github.com/vitejs/vite-plugin-react/issues/1110)) ([829b2ca](https://github.com/vitejs/vite-plugin-react/commit/829b2ca2d69244c06ea6acf745b2089893dbe043))
* **rsc:** copy only imported css and assets from rsc environemnt to client environment ([#1112](https://github.com/vitejs/vite-plugin-react/issues/1112)) ([a4572ab](https://github.com/vitejs/vite-plugin-react/commit/a4572abcbdde2a70befd7aa310283a341be9e800))

### Miscellaneous Chores

* **deps:** update dependency @types/react to ^19.2.13 ([#1102](https://github.com/vitejs/vite-plugin-react/issues/1102)) ([a6e6502](https://github.com/vitejs/vite-plugin-react/commit/a6e65026547c63254983fe1f4d6211efdf1b7575))
* **deps:** update dependency @types/react to ^19.2.14 ([#1108](https://github.com/vitejs/vite-plugin-react/issues/1108)) ([c35c18c](https://github.com/vitejs/vite-plugin-react/commit/c35c18c49b8013c5df8e537972509ae170e995df))

## <small>[0.5.19](https://github.com/vitejs/vite-plugin-react/compare/plugin-rsc@0.5.18...plugin-rsc@0.5.19) (2026-02-05)</small>
### Bug Fixes

* **plugin-rsc:** avoid stripping rolldown runtime during scan build ([#1096](https://github.com/vitejs/vite-plugin-react/issues/1096)) ([0cf67ac](https://github.com/vitejs/vite-plugin-react/commit/0cf67ac66b1b5673c6d4b5a259c5743f23302489))

### Miscellaneous Chores

* **plugin-rsc:** fix typo in server action transform module ([#1095](https://github.com/vitejs/vite-plugin-react/issues/1095)) ([ac101ea](https://github.com/vitejs/vite-plugin-react/commit/ac101ea49217eacbada80ed00f1e9f6f52824a74))

## <small>[0.5.18](https://github.com/vitejs/vite-plugin-react/compare/plugin-rsc@0.5.17...plugin-rsc@0.5.18) (2026-02-03)</small>
### Bug Fixes

* **deps:** update all non-major dependencies ([#1090](https://github.com/vitejs/vite-plugin-react/issues/1090)) ([99e480c](https://github.com/vitejs/vite-plugin-react/commit/99e480cf01323268b6f7d5e582ba1662728845d9))
* **plugin-rsc:** cjs to esm interop helper doesn't handle native/external cjs import properly ([#1092](https://github.com/vitejs/vite-plugin-react/issues/1092)) ([a57f2dd](https://github.com/vitejs/vite-plugin-react/commit/a57f2dd3d2276371b2949dbe10fe21c148fa3e5d))

### Performance Improvements

* **plugin-rsc:** add hook filters ([#1094](https://github.com/vitejs/vite-plugin-react/issues/1094)) ([9b3bdde](https://github.com/vitejs/vite-plugin-react/commit/9b3bdde1eb6e11ddc3b564b119508dd632705f60))

### Miscellaneous Chores

* **deps:** update dependency @types/react to ^19.2.10 ([#1088](https://github.com/vitejs/vite-plugin-react/issues/1088)) ([4a858ea](https://github.com/vitejs/vite-plugin-react/commit/4a858ea0539ec5a85cbf733287713730560ce268))

### Code Refactoring

* **plugin-rsc:** convert hooks to nested handler form ([#1093](https://github.com/vitejs/vite-plugin-react/issues/1093)) ([f7ea163](https://github.com/vitejs/vite-plugin-react/commit/f7ea1635b96c758fb4b1925ea679b633008c5e88))

## <small>[0.5.17](https://github.com/vitejs/vite-plugin-react/compare/plugin-rsc@0.5.16...plugin-rsc@0.5.17) (2026-01-27)</small>
### Bug Fixes

* **deps:** update all non-major dependencies ([#1083](https://github.com/vitejs/vite-plugin-react/issues/1083)) ([e327da4](https://github.com/vitejs/vite-plugin-react/commit/e327da491fcc0eb9e10b98d7dd674b8375cb0f4f))
* **deps:** update react 19.2.4 ([#1084](https://github.com/vitejs/vite-plugin-react/issues/1084)) ([77f5e42](https://github.com/vitejs/vite-plugin-react/commit/77f5e429d49b53c4115581abccaa9f5405bdf079))

### Miscellaneous Chores

* **deps:** update dependency @types/react to ^19.2.9 ([#1082](https://github.com/vitejs/vite-plugin-react/issues/1082)) ([8528e98](https://github.com/vitejs/vite-plugin-react/commit/8528e98bb94da1ba32f24d24966ccb89d6cfd006))
* **plugin-rsc:** remove unused debug component ([#1081](https://github.com/vitejs/vite-plugin-react/issues/1081)) ([c408d21](https://github.com/vitejs/vite-plugin-react/commit/c408d21f3e3e53bafe5f6a5d219ed84ead81801d))

## <small>[0.5.16](https://github.com/vitejs/vite-plugin-react/compare/plugin-rsc@0.5.15...plugin-rsc@0.5.16) (2026-01-22)</small>
### Features

* **plugin-rsc:** expose `onClientReference` callback in `renderToReadableStream` ([#1079](https://github.com/vitejs/vite-plugin-react/issues/1079)) ([454c742](https://github.com/vitejs/vite-plugin-react/commit/454c742154939391d2df513a5c7764b2af8ec573))

### Tests

* **plugin-rsc:** add non-form action server action tests ([#1080](https://github.com/vitejs/vite-plugin-react/issues/1080)) ([6976167](https://github.com/vitejs/vite-plugin-react/commit/69761670581e7e246ada819a94d7bdf51f352f5c))

## <small>[0.5.15](https://github.com/vitejs/vite-plugin-react/compare/plugin-rsc@0.5.14...plugin-rsc@0.5.15) (2026-01-21)</small>
### Features

* **plugin-rsc:** add `customClientEntry` option to opt out of "index" entry convention ([#1068](https://github.com/vitejs/vite-plugin-react/issues/1068)) ([8dc7e5f](https://github.com/vitejs/vite-plugin-react/commit/8dc7e5fa1191813bcfb9de1950a63ae289d10732))
* **plugin-rsc:** add callback to be notified when client reference dependencies are loaded ([#1065](https://github.com/vitejs/vite-plugin-react/issues/1065)) ([c2549ce](https://github.com/vitejs/vite-plugin-react/commit/c2549cea3af8d5148ef5fc5702fe86a939a2a36b))
* **plugin-rsc:** allow to control whether CSS links use React's `precedence` attribute ([#1064](https://github.com/vitejs/vite-plugin-react/issues/1064)) ([d143cd5](https://github.com/vitejs/vite-plugin-react/commit/d143cd565f9074a9895c0b6289276e16a2fffd55))
* **rsc:** add `import.meta.viteRsc.import` API ([#1063](https://github.com/vitejs/vite-plugin-react/issues/1063)) ([b0e7a1f](https://github.com/vitejs/vite-plugin-react/commit/b0e7a1f363a61b5c7e929b431853a0eadf620585))

### Bug Fixes

* **deps:** update all non-major dependencies ([#1066](https://github.com/vitejs/vite-plugin-react/issues/1066)) ([58dfb9d](https://github.com/vitejs/vite-plugin-react/commit/58dfb9d70f3d12db529c2e3da8e80ad36168cceb))
* **plugin-rsc:** move `onClientReference` to `wrapResourceProxy` and fix dev  ([#1073](https://github.com/vitejs/vite-plugin-react/issues/1073)) ([f3963a7](https://github.com/vitejs/vite-plugin-react/commit/f3963a75106b0a50e0dd4cccc4cfb1dc463de9a4))

### Miscellaneous Chores

* add metadata for vite-plugin-registry ([#1078](https://github.com/vitejs/vite-plugin-react/issues/1078)) ([3d3dbc2](https://github.com/vitejs/vite-plugin-react/commit/3d3dbc2c1de09f1d2bd3ff3483415a73bdf61e96))
* **rsc:** change starter server export to `export default { fetch }` ([#1077](https://github.com/vitejs/vite-plugin-react/issues/1077)) ([ff5c076](https://github.com/vitejs/vite-plugin-react/commit/ff5c07681d7da5875ec4d9f30b54c43bd1fc7cd7))

### Tests

* **plugin-rsc:** add rolldownOptions test coverage ([#1075](https://github.com/vitejs/vite-plugin-react/issues/1075)) ([8272e19](https://github.com/vitejs/vite-plugin-react/commit/8272e19cef6adbe60506fdbb67bb6f0c1fa9d9ce))

## <small>[0.5.14](https://github.com/vitejs/vite-plugin-react/compare/plugin-rsc@0.5.13...plugin-rsc@0.5.14) (2026-01-16)</small>
### Bug Fixes

* **rsc:** correctly select entry chunk when multiple chunks are named "index" (fix [#1060](https://github.com/vitejs/vite-plugin-react/issues/1060)) ([#1061](https://github.com/vitejs/vite-plugin-react/issues/1061)) ([3536062](https://github.com/vitejs/vite-plugin-react/commit/35360623f29c32eced1d6b2e1965239c146a8079))
* **rsc:** remove redundant `builder.rsc` injection ([#1055](https://github.com/vitejs/vite-plugin-react/issues/1055)) ([a599f46](https://github.com/vitejs/vite-plugin-react/commit/a599f462a29d8f6f7c4963f93fa464923e96a425))

### Miscellaneous Chores

* **rsc:** update starter-cf-single example ([#1062](https://github.com/vitejs/vite-plugin-react/issues/1062)) ([82f45aa](https://github.com/vitejs/vite-plugin-react/commit/82f45aa721345ccfb9b6d8b1a8c9a17901f5cff6))

### Tests

* **rsc:** add lazy client CSS reproduction ([#1056](https://github.com/vitejs/vite-plugin-react/issues/1056)) ([caf9bf1](https://github.com/vitejs/vite-plugin-react/commit/caf9bf1d130e187d3f924967075386278d2eca85))
* **rsc:** fix flaky streaming test ([#1059](https://github.com/vitejs/vite-plugin-react/issues/1059)) ([e8271c1](https://github.com/vitejs/vite-plugin-react/commit/e8271c167dc275c38995d5ce25e87ca91766af7b))
* **rsc:** use default CSS auto-injection in basic e2e fixture ([#1058](https://github.com/vitejs/vite-plugin-react/issues/1058)) ([a1f1e99](https://github.com/vitejs/vite-plugin-react/commit/a1f1e9911795b44c26466d715c99b76c66c965c9))

## <small>[0.5.13](https://github.com/vitejs/vite-plugin-react/compare/plugin-rsc@0.5.12...plugin-rsc@0.5.13) (2026-01-15)</small>
### Features

* **rsc:** add `customBuildApp` option  ([#1052](https://github.com/vitejs/vite-plugin-react/issues/1052)) ([8aaab1b](https://github.com/vitejs/vite-plugin-react/commit/8aaab1beaf9a76d36b9f28054c40fd3480a99494))

### Bug Fixes

* **rsc:** support nested RSC outDir inside SSR outDir ([#1053](https://github.com/vitejs/vite-plugin-react/issues/1053)) ([35004e3](https://github.com/vitejs/vite-plugin-react/commit/35004e321005147926a4c3e0bbd4715f8e30c65c))

## <small>[0.5.12](https://github.com/vitejs/vite-plugin-react/compare/plugin-rsc@0.5.11...plugin-rsc@0.5.12) (2026-01-14)</small>
### Features

* **rsc:** add resolved-id proxy for virtual modules + document ?direct limitation ([#1050](https://github.com/vitejs/vite-plugin-react/issues/1050)) ([77c1b1b](https://github.com/vitejs/vite-plugin-react/commit/77c1b1b256bf5cdf992bcf6d3b53b3316136ede4))

### Bug Fixes

* **deps:** update all non-major dependencies ([#1048](https://github.com/vitejs/vite-plugin-react/issues/1048)) ([fefad3d](https://github.com/vitejs/vite-plugin-react/commit/fefad3dfd9a8505cb8e99d48848d56aa56a7bb48))
* **deps:** update dependency react-router to v7.12.0 [security] ([#1042](https://github.com/vitejs/vite-plugin-react/issues/1042)) ([79bf57c](https://github.com/vitejs/vite-plugin-react/commit/79bf57cc8b9c77e33970ec2e876bd6d2f1568d5d))

### Miscellaneous Chores

* **deps:** update dependency @types/react to ^19.2.8 ([#1047](https://github.com/vitejs/vite-plugin-react/issues/1047)) ([a5124db](https://github.com/vitejs/vite-plugin-react/commit/a5124db7210019b8c2a3f170d8a218262eba8da4))
* setup oxfmt for formatting ([#997](https://github.com/vitejs/vite-plugin-react/issues/997)) ([36704df](https://github.com/vitejs/vite-plugin-react/commit/36704df36f17f767b8c591327dbd03bf7869b5ea))

## <small>[0.5.11](https://github.com/vitejs/vite-plugin-react/compare/plugin-rsc@0.5.10...plugin-rsc@0.5.11) (2026-01-06)</small>
### Features

* **rsc:** support optional single entry for `loadModule` ([#1040](https://github.com/vitejs/vite-plugin-react/issues/1040)) ([261bde2](https://github.com/vitejs/vite-plugin-react/commit/261bde21db0482f70b18f59035df107aa3f59ada))
* **rsc:** use `__VITE_ENVIRONMENT_RUNNER_IMPORT__` for `import.meta.viteRsc.loadModule` global ([#1037](https://github.com/vitejs/vite-plugin-react/issues/1037)) ([687458d](https://github.com/vitejs/vite-plugin-react/commit/687458df29bfc2454b87994fab676603fb2d312a))

### Miscellaneous Chores

* **rsc:** update rsc payload url in example ([#1041](https://github.com/vitejs/vite-plugin-react/issues/1041)) ([5c440f9](https://github.com/vitejs/vite-plugin-react/commit/5c440f90d63d398412b2561fa9d97ecef2ac9665))

### Tests

* **rsc:** fix flaky scan.test.ts by initializing es-module-lexer WASM in test setup ([#1038](https://github.com/vitejs/vite-plugin-react/issues/1038)) ([04cba94](https://github.com/vitejs/vite-plugin-react/commit/04cba943fa70d1aacc20eb6167eb4e13433cc3f6))

## <small>[0.5.10](https://github.com/vitejs/vite-plugin-react/compare/plugin-rsc@0.5.9...plugin-rsc@0.5.10) (2026-01-05)</small>
### Bug Fixes

* **deps:** update all non-major dependencies ([#1030](https://github.com/vitejs/vite-plugin-react/issues/1030)) ([6d203af](https://github.com/vitejs/vite-plugin-react/commit/6d203af3ca5d43c24cee08d25e9b333315b6261e))
* **rsc:** use proper origin for source map lookup ([#1031](https://github.com/vitejs/vite-plugin-react/issues/1031)) ([4340cce](https://github.com/vitejs/vite-plugin-react/commit/4340cce69a62fa8a762a6a049e75405974444628))

## <small>[0.5.9](https://github.com/vitejs/vite-plugin-react/compare/plugin-rsc@0.5.8...plugin-rsc@0.5.9) (2025-12-16)</small>
### Bug Fixes

* **rsc:** fix `findSourceMapURL` on Windows ([#1025](https://github.com/vitejs/vite-plugin-react/issues/1025)) ([4d77ae3](https://github.com/vitejs/vite-plugin-react/commit/4d77ae3b5055079677d702b63494863cc632c3d7))

## <small>[0.5.8](https://github.com/vitejs/vite-plugin-react/compare/plugin-rsc@0.5.7...plugin-rsc@0.5.8) (2025-12-16)</small>
### Bug Fixes

* **deps:** update all non-major dependencies ([#1020](https://github.com/vitejs/vite-plugin-react/issues/1020)) ([b0a929b](https://github.com/vitejs/vite-plugin-react/commit/b0a929b933cd14834db14a032d4fbe9518d59000))
* **rsc:** validate `findSourceMapURL` request ([#1024](https://github.com/vitejs/vite-plugin-react/issues/1024)) ([582fba0](https://github.com/vitejs/vite-plugin-react/commit/582fba0b9a52b13fcff6beaaa3bfbd532bc5359d))

### Performance Improvements

* **rsc:** use `srvx/node` in dev and preview ([#964](https://github.com/vitejs/vite-plugin-react/issues/964)) ([5a41e3b](https://github.com/vitejs/vite-plugin-react/commit/5a41e3b60719bbf52dd68621e58b3eb8f78c8888))

### Documentation

* **plugin-rsc:** clarify arbitrary React version support for security updates ([#1018](https://github.com/vitejs/vite-plugin-react/issues/1018)) ([8ea9eda](https://github.com/vitejs/vite-plugin-react/commit/8ea9eda3c6984c254f9db22cbe9bc044fc4fddd0))

### Miscellaneous Chores

* **deps:** update tsdown ([#1021](https://github.com/vitejs/vite-plugin-react/issues/1021)) ([baa49a2](https://github.com/vitejs/vite-plugin-react/commit/baa49a20c502b6edd3eb31c28002619e5dcd8698))

## <small>[0.5.7](https://github.com/vitejs/vite-plugin-react/compare/plugin-rsc@0.5.6...plugin-rsc@0.5.7) (2025-12-12)</small>
### Bug Fixes

* **deps:** update all non-major dependencies ([#1008](https://github.com/vitejs/vite-plugin-react/issues/1008)) ([1f372b6](https://github.com/vitejs/vite-plugin-react/commit/1f372b65aca67a58230f4eabbc704f43f53b5236))
* **deps:** update dependency es-module-lexer to v2 ([#1009](https://github.com/vitejs/vite-plugin-react/issues/1009)) ([f4c4f9a](https://github.com/vitejs/vite-plugin-react/commit/f4c4f9a438b61c53e4fff5cdea614fcb6dcb597f))
* **deps:** update react 19.2.3 ([#1017](https://github.com/vitejs/vite-plugin-react/issues/1017)) ([cfa3c8b](https://github.com/vitejs/vite-plugin-react/commit/cfa3c8b3ead0dc9c71046e6edf64c6c2b9909e2b))

## <small>[0.5.6](https://github.com/vitejs/vite-plugin-react/compare/plugin-rsc@0.5.5...plugin-rsc@0.5.6) (2025-12-08)</small>
### Bug Fixes

* **rsc:** validate reference id on dev ([#1010](https://github.com/vitejs/vite-plugin-react/issues/1010)) ([fe634b5](https://github.com/vitejs/vite-plugin-react/commit/fe634b58210d0a4a146a7faae56cd71af3bb9af4))

## <small>[0.5.5](https://github.com/vitejs/vite-plugin-react/compare/plugin-rsc@0.5.4...plugin-rsc@0.5.5) (2025-12-04)</small>
### Features

* **rsc:** support serialization of Request and Response with `loadModuleDevProxy` ([#1004](https://github.com/vitejs/vite-plugin-react/issues/1004)) ([7f71e15](https://github.com/vitejs/vite-plugin-react/commit/7f71e15b4524e203b05e762e378cefd5abae1cb7))

### Miscellaneous Chores

* **rsc/examples:** use normalized request after `parseRenderRequest` ([#1005](https://github.com/vitejs/vite-plugin-react/issues/1005)) ([b14456c](https://github.com/vitejs/vite-plugin-react/commit/b14456cf4354bbf982240ea74afa28287602cdbb))

### Code Refactoring

* **rsc:** simplify proxy get access ([#1002](https://github.com/vitejs/vite-plugin-react/issues/1002)) ([cc77583](https://github.com/vitejs/vite-plugin-react/commit/cc77583c441594fe53fc820b8e362d32d4c1810b))

## <small>[0.5.4](https://github.com/vitejs/vite-plugin-react/compare/plugin-rsc@0.5.3...plugin-rsc@0.5.4) (2025-12-04)</small>
### Bug Fixes

* **rsc:** fix deserializing client reference in server environment with React 19.2.1+ ([#1000](https://github.com/vitejs/vite-plugin-react/issues/1000)) ([486ebb0](https://github.com/vitejs/vite-plugin-react/commit/486ebb03defe1608505fd8ecd05623f6ec1c4571))

## <small>[0.5.3](https://github.com/vitejs/vite-plugin-react/compare/plugin-rsc@0.5.2...plugin-rsc@0.5.3) (2025-12-03)</small>
### Bug Fixes

* **deps:** update all non-major dependencies ([#995](https://github.com/vitejs/vite-plugin-react/issues/995)) ([bcda041](https://github.com/vitejs/vite-plugin-react/commit/bcda0414e48d6fa94474725a0f8088cdf156ff48))
* **deps:** update react 19.2.1 ([#998](https://github.com/vitejs/vite-plugin-react/issues/998)) ([d52455e](https://github.com/vitejs/vite-plugin-react/commit/d52455e72cf911ca0586777e077e0f3a2dec47ea))

## <small>[0.5.2](https://github.com/vitejs/vite-plugin-react/compare/plugin-rsc@0.5.1...plugin-rsc@0.5.2) (2025-11-28)</small>
### Bug Fixes

* **deps:** update all non-major dependencies ([#953](https://github.com/vitejs/vite-plugin-react/issues/953)) ([0849e42](https://github.com/vitejs/vite-plugin-react/commit/0849e420b30a6183c9364aae2320435684696090))
* **deps:** update all non-major dependencies ([#960](https://github.com/vitejs/vite-plugin-react/issues/960)) ([9cabe27](https://github.com/vitejs/vite-plugin-react/commit/9cabe2720f571338cc319c957f285e6f787f23fa))
* **deps:** update all non-major dependencies ([#968](https://github.com/vitejs/vite-plugin-react/issues/968)) ([41cb823](https://github.com/vitejs/vite-plugin-react/commit/41cb8237bfb902fe1873c55de0780f0ca2cf3640))
* **deps:** update all non-major dependencies ([#982](https://github.com/vitejs/vite-plugin-react/issues/982)) ([c80546d](https://github.com/vitejs/vite-plugin-react/commit/c80546d88a4e01eaa50d93196ac709b6e45746df))
* **rsc:** fix `loadModuleDevProxy` with `@cloudflare/vite-plugin` ([#993](https://github.com/vitejs/vite-plugin-react/issues/993)) ([8e1a408](https://github.com/vitejs/vite-plugin-react/commit/8e1a408df9a10d0c7210dbc369afbc62721465b9))

### Documentation

* **rsc:** combine canary/experimental and react-server-dom-webpack sections ([#942](https://github.com/vitejs/vite-plugin-react/issues/942)) ([5907c63](https://github.com/vitejs/vite-plugin-react/commit/5907c63b46994ea155e1c61f231052220ce10d3e))

### Miscellaneous Chores

* **deps:** update dependency @types/node to v24 ([#970](https://github.com/vitejs/vite-plugin-react/issues/970)) ([fc76c72](https://github.com/vitejs/vite-plugin-react/commit/fc76c72e42b4a9ce16e3ac844fdc1039838820e2))
* **deps:** update dependency @types/react to ^19.2.7 ([#988](https://github.com/vitejs/vite-plugin-react/issues/988)) ([c0656e6](https://github.com/vitejs/vite-plugin-react/commit/c0656e6d1ebf2e387bf7f301475e67d253f3223e))
* **deps:** update react-related dependencies ([#981](https://github.com/vitejs/vite-plugin-react/issues/981)) ([8db1e56](https://github.com/vitejs/vite-plugin-react/commit/8db1e56012dfcda565639c1c458a813266604140))
* **deps:** update vite v7.1.12 ([#961](https://github.com/vitejs/vite-plugin-react/issues/961)) ([99d0fc4](https://github.com/vitejs/vite-plugin-react/commit/99d0fc443caf7c92c7f2771b29ecc784a1aa7240))
* **rsc/example:** fallback to CSR on SSR error ([#973](https://github.com/vitejs/vite-plugin-react/issues/973)) ([120c145](https://github.com/vitejs/vite-plugin-react/commit/120c145569c370e179ced727a5f5928431c3ad53))
* **rsc/example:** fix typo ([#977](https://github.com/vitejs/vite-plugin-react/issues/977)) ([14c2324](https://github.com/vitejs/vite-plugin-react/commit/14c23243c6d78759ce623c75feb44dc3dbb8a144))
* **rsc/example:** use different url for RSC and SSR requests ([#975](https://github.com/vitejs/vite-plugin-react/issues/975)) ([2994900](https://github.com/vitejs/vite-plugin-react/commit/2994900a697edcc5b251f7beed3104601780228d))
* **rsc:** example of `rsc` environment on browser module runner ([#933](https://github.com/vitejs/vite-plugin-react/issues/933)) ([26f0f20](https://github.com/vitejs/vite-plugin-react/commit/26f0f20f8384c1ce3cc564fdc775dbaff19b1f93))
* **rsc:** remove `use(payload)` workaround ([#966](https://github.com/vitejs/vite-plugin-react/issues/966)) ([83f7abd](https://github.com/vitejs/vite-plugin-react/commit/83f7abd4640b524d5f777e43d358f196d05e2911))
* **rsc:** server function error handling example ([#971](https://github.com/vitejs/vite-plugin-react/issues/971)) ([67427fc](https://github.com/vitejs/vite-plugin-react/commit/67427fc46e4e8235208e20e454557ddc9aa94c27))
* **rsc:** use websocket for browser module runner transport ([#946](https://github.com/vitejs/vite-plugin-react/issues/946)) ([165b5d5](https://github.com/vitejs/vite-plugin-react/commit/165b5d54f7af1ba18e6ab882c892a8f750443b12))

### Tests

* **rsc:** update assertions for new vite build logs ([#947](https://github.com/vitejs/vite-plugin-react/issues/947)) ([081ee7c](https://github.com/vitejs/vite-plugin-react/commit/081ee7c6920e61ee04db8baf08a61a3de41d85eb))

## <small>[0.5.1](https://github.com/vitejs/vite-plugin-react/compare/plugin-rsc@0.5.0...plugin-rsc@0.5.1) (2025-10-23)</small>
### Features

* **rsc:** show logs for build steps ([#936](https://github.com/vitejs/vite-plugin-react/issues/936)) ([170f74e](https://github.com/vitejs/vite-plugin-react/commit/170f74e264d611fccc87125fff7af17df0eeed60))

### Bug Fixes

* **deps:** update all non-major dependencies ([#918](https://github.com/vitejs/vite-plugin-react/issues/918)) ([a2d76d9](https://github.com/vitejs/vite-plugin-react/commit/a2d76d94768fa6ec33d8045ea51a1f6aa6026da2))
* **rsc:** fix "use server" transform for source file without ending new line ([#923](https://github.com/vitejs/vite-plugin-react/issues/923)) ([4b2768f](https://github.com/vitejs/vite-plugin-react/commit/4b2768f7bbd4ee51af3ecc21aa29d465f4f0c16e))
* **rsc:** fix false detection of `import.meta.viteRsc` API inside comments and strings ([#938](https://github.com/vitejs/vite-plugin-react/issues/938)) ([a212cd5](https://github.com/vitejs/vite-plugin-react/commit/a212cd5b1f5546b2bd9cf59110d94c4cb53829f3))

### Miscellaneous Chores

* **deps:** update all non-major dependencies ([#926](https://github.com/vitejs/vite-plugin-react/issues/926)) ([c54d3c6](https://github.com/vitejs/vite-plugin-react/commit/c54d3c69983695785c90998760d0ec879c84dd33))
* **deps:** update dependency @types/react-dom to ^19.2.2 ([#927](https://github.com/vitejs/vite-plugin-react/issues/927)) ([31445e5](https://github.com/vitejs/vite-plugin-react/commit/31445e525f3d3477d85f3497220e58174c688e3e))
* **rsc:** remove redundant SSG test from isolated.test.ts ([#940](https://github.com/vitejs/vite-plugin-react/issues/940)) ([202ed19](https://github.com/vitejs/vite-plugin-react/commit/202ed19a3b7cda4c109663489aa1dea6de9bf3a0))
* **rsc:** use one-liner for vite-plugin-inspect in examples ([#941](https://github.com/vitejs/vite-plugin-react/issues/941)) ([b2c00ed](https://github.com/vitejs/vite-plugin-react/commit/b2c00edf7b60d4ae51cbf4bb0ed052df71a689da))

## [0.5.0](https://github.com/vitejs/vite-plugin-react/compare/plugin-rsc@0.4.34...plugin-rsc@0.5.0) (2025-10-09)
### ⚠ BREAKING CHANGES

* **rsc:** remove deprecated features (#917)

### Bug Fixes

* **deps:** update react-related dependencies ([#901](https://github.com/vitejs/vite-plugin-react/issues/901)) ([b79592a](https://github.com/vitejs/vite-plugin-react/commit/b79592a72add1806162afe553d79a5eae23252bd))

### Code Refactoring

* **rsc:** remove deprecated features ([#917](https://github.com/vitejs/vite-plugin-react/issues/917)) ([3d568c7](https://github.com/vitejs/vite-plugin-react/commit/3d568c73ac2d5cd4aaf9f0e8c5b62ec7a1e51d3c))

## <small>[0.4.34](https://github.com/vitejs/vite-plugin-react/compare/plugin-rsc@0.4.33...plugin-rsc@0.4.34) (2025-10-09)</small>
### Features

* **rsc:** use locally installed `react-server-dom-webpack` when available ([#915](https://github.com/vitejs/vite-plugin-react/issues/915)) ([3506cfa](https://github.com/vitejs/vite-plugin-react/commit/3506cfa5ab086b90b8c96878f385d77762bd277c))

### Miscellaneous Chores

* **rsc:** remove loader from react-router example for react 19.2 ([#910](https://github.com/vitejs/vite-plugin-react/issues/910)) ([4cafd9a](https://github.com/vitejs/vite-plugin-react/commit/4cafd9a29234071732f0f3ea8a82d94a01851a45))
* **rsc:** update `compatibility_date` for `WeakRef` ([#912](https://github.com/vitejs/vite-plugin-react/issues/912)) ([91bcc08](https://github.com/vitejs/vite-plugin-react/commit/91bcc0882b615bc2b47147d4c0236bce9e46b78f))

## <small>[0.4.33](https://github.com/vitejs/vite-plugin-react/compare/plugin-rsc@0.4.32...plugin-rsc@0.4.33) (2025-10-08)</small>
### Bug Fixes

* **deps:** update all non-major dependencies ([#887](https://github.com/vitejs/vite-plugin-react/issues/887)) ([407795d](https://github.com/vitejs/vite-plugin-react/commit/407795dbd0129b069cf3ac842846687485a5ef00))
* **deps:** update all non-major dependencies ([#896](https://github.com/vitejs/vite-plugin-react/issues/896)) ([2d239fc](https://github.com/vitejs/vite-plugin-react/commit/2d239fc8dec2ab499282eaea45b2bffb8d182f26))
* **rsc/cjs:** add `__filename` and `__dirname` ([#908](https://github.com/vitejs/vite-plugin-react/issues/908)) ([0ba0d71](https://github.com/vitejs/vite-plugin-react/commit/0ba0d71bc92822946f327760691db3d6f7d87106))
* **rsc/cjs:** unwrap `default` based on `__cjs_module_runner_transform` marker ([#905](https://github.com/vitejs/vite-plugin-react/issues/905)) ([1216caf](https://github.com/vitejs/vite-plugin-react/commit/1216caf70621b8760c4226624939b77e7ece4f42))

### Code Refactoring

* **rsc:** move common code for `transformCjsToEsm` ([#909](https://github.com/vitejs/vite-plugin-react/issues/909)) ([ac61c62](https://github.com/vitejs/vite-plugin-react/commit/ac61c624d8a7f860af735ad288491b5c50c656bb))

## <small>[0.4.32](https://github.com/vitejs/vite-plugin-react/compare/plugin-rsc@0.4.31...plugin-rsc@0.4.32) (2025-09-26)</small>
### Bug Fixes

* **deps:** update all non-major dependencies ([#851](https://github.com/vitejs/vite-plugin-react/issues/851)) ([3c2ebf8](https://github.com/vitejs/vite-plugin-react/commit/3c2ebf89de7f5e40ed0ef932993f7d0b7695719b))
* **rsc:** reject inline "use server" inside "use client" module ([#884](https://github.com/vitejs/vite-plugin-react/issues/884)) ([5bc3f79](https://github.com/vitejs/vite-plugin-react/commit/5bc3f79fb4356ebf574b6ba28e4c7a315f4336de))

### Miscellaneous Chores

* **deps:** update all non-major dependencies ([#879](https://github.com/vitejs/vite-plugin-react/issues/879)) ([608f266](https://github.com/vitejs/vite-plugin-react/commit/608f266c8d53f41a6b1541de35b218fe2640ec05))
* **rsc:** fix typo ([#885](https://github.com/vitejs/vite-plugin-react/issues/885)) ([b81470c](https://github.com/vitejs/vite-plugin-react/commit/b81470c3076e079be517b7bf92325760ba89fd3d))

## <small>[0.4.31](https://github.com/vitejs/vite-plugin-react/compare/plugin-rsc@0.4.30...plugin-rsc@0.4.31) (2025-09-17)</small>
### Bug Fixes

* **rsc:** fix plugin name in `client-only` error message ([#862](https://github.com/vitejs/vite-plugin-react/issues/862)) ([0f2fbc7](https://github.com/vitejs/vite-plugin-react/commit/0f2fbc7c1fe2b6228864c5b424cea2309323fb67))
* **rsc:** remove server style when css import is removed ([#849](https://github.com/vitejs/vite-plugin-react/issues/849)) ([4ae3f18](https://github.com/vitejs/vite-plugin-react/commit/4ae3f184eaa3e7fe559ccaf67c35e17a6e7fefa0))
* **rsc:** show import chain for server-only and client-only import error ([#867](https://github.com/vitejs/vite-plugin-react/issues/867)) ([ba16c34](https://github.com/vitejs/vite-plugin-react/commit/ba16c34f6b70e68f29bff110c6906829ec3b2e8d))

### Documentation

* **rsc:** mention `validateImports` option for build time `server-only` and `client-only` validation ([#858](https://github.com/vitejs/vite-plugin-react/issues/858)) ([a96a6b2](https://github.com/vitejs/vite-plugin-react/commit/a96a6b2ef0afc1cc914885d4514865711d978fbf))
* **rsc:** separate "Tips" section ([#864](https://github.com/vitejs/vite-plugin-react/issues/864)) ([32cfa5f](https://github.com/vitejs/vite-plugin-react/commit/32cfa5fe1e9c255e59a29c14d1b8585772f7b61e))

### Miscellaneous Chores

* **rsc:** add missing rsc-html-stream dep (fix [#857](https://github.com/vitejs/vite-plugin-react/issues/857)) ([#868](https://github.com/vitejs/vite-plugin-react/issues/868)) ([c30cf1a](https://github.com/vitejs/vite-plugin-react/commit/c30cf1a7db312a2643de426c7ac13479ce90289a))

### Tests

* **rsc:** tweak assertions for rolldown-vite ([#869](https://github.com/vitejs/vite-plugin-react/issues/869)) ([a2a287a](https://github.com/vitejs/vite-plugin-react/commit/a2a287aef6be302a771b8f7c512f190578412685))

## <small>[0.4.30](https://github.com/vitejs/vite-plugin-react/compare/plugin-rsc@0.4.29...plugin-rsc@0.4.30) (2025-09-15)</small>
### Features

* **rsc:** support `export default { fetch }` as server handler entry ([#839](https://github.com/vitejs/vite-plugin-react/issues/839)) ([cb5ce55](https://github.com/vitejs/vite-plugin-react/commit/cb5ce555e234166022dd899c71c88ad3eb7e5192))

### Bug Fixes

* **rsc:** `copyPublicDir: false` for server build ([#831](https://github.com/vitejs/vite-plugin-react/issues/831)) ([12b05bb](https://github.com/vitejs/vite-plugin-react/commit/12b05bb3ec0155459b205199432b35e05ef3594a))
* **rsc:** fix cjs transform to preserve `module.exports` on `require` side and allow `exports` assignment + expose `cjsModuleRunnerPlugin` ([#833](https://github.com/vitejs/vite-plugin-react/issues/833)) ([f63bb83](https://github.com/vitejs/vite-plugin-react/commit/f63bb83c7070d07ae5f488cdc9ac643bac61ba59))
* **rsc:** keep server stylesheet link for hmr and avoid injecting css via client js ([#841](https://github.com/vitejs/vite-plugin-react/issues/841)) ([2b7b90f](https://github.com/vitejs/vite-plugin-react/commit/2b7b90f9ee94ca70beda90f288df2a5b6b260900))

### Documentation

* **rsc:** remove unimportant APIs ([#830](https://github.com/vitejs/vite-plugin-react/issues/830)) ([9cabda1](https://github.com/vitejs/vite-plugin-react/commit/9cabda1574f95a123ba5f90ed94ed9bc9f8f04fc))
* **rsc:** replace degit with create-vite ([#846](https://github.com/vitejs/vite-plugin-react/issues/846)) ([7c3edba](https://github.com/vitejs/vite-plugin-react/commit/7c3edba29b4996a77862c7dc7cb47bf51418dcd0))

### Miscellaneous Chores

* **rsc:** remove double `import.meta.hot.accept` ([#840](https://github.com/vitejs/vite-plugin-react/issues/840)) ([a4bc2e0](https://github.com/vitejs/vite-plugin-react/commit/a4bc2e0c6cf7426dcb7b8b2945ca46377a7db688))

### Code Refactoring

* **rsc:** self-accept css module direct request module on client environment ([#842](https://github.com/vitejs/vite-plugin-react/issues/842)) ([e37788b](https://github.com/vitejs/vite-plugin-react/commit/e37788bbde37daa9f6954891e90832566e65a667))
* **rsc:** use `addWatchFile` to invalidate server css virtual ([#847](https://github.com/vitejs/vite-plugin-react/issues/847)) ([78a3f56](https://github.com/vitejs/vite-plugin-react/commit/78a3f56002d98f609998fd2cdad8e0299080cb8b))

### Tests

* **rsc:** fix renderBuiltUrl runtime for css ([#838](https://github.com/vitejs/vite-plugin-react/issues/838)) ([19d14c2](https://github.com/vitejs/vite-plugin-react/commit/19d14c220bc66b1d985f5e018876dc5d5ff7b5ce))
* **rsc:** test adding css import works without reload ([#845](https://github.com/vitejs/vite-plugin-react/issues/845)) ([eab0a16](https://github.com/vitejs/vite-plugin-react/commit/eab0a16986d6cd6cd70621c5b1bf18b6d4425ca8))
* **rsc:** tweak timeout ([#854](https://github.com/vitejs/vite-plugin-react/issues/854)) ([456449d](https://github.com/vitejs/vite-plugin-react/commit/456449d5c757f3fea51976b6c92ffd69ec767640))

## <small>[0.4.29](https://github.com/vitejs/vite-plugin-react/compare/plugin-rsc@0.4.28...plugin-rsc@0.4.29) (2025-09-09)</small>
### Features

* **rsc:** expose `transforms` utils ([#828](https://github.com/vitejs/vite-plugin-react/issues/828)) ([0a8e4dc](https://github.com/vitejs/vite-plugin-react/commit/0a8e4dcb664d728dbb41bd3ec12b3d258176dd7b))

### Bug Fixes

* **deps:** update all non-major dependencies ([#823](https://github.com/vitejs/vite-plugin-react/issues/823)) ([afa28f1](https://github.com/vitejs/vite-plugin-react/commit/afa28f1675e8169f6494413b2bb69577b9cbf6f5))
* **rsc:** fix build error when entire client reference module is tree-shaken ([#827](https://github.com/vitejs/vite-plugin-react/issues/827)) ([f515bd8](https://github.com/vitejs/vite-plugin-react/commit/f515bd8d82122ba4a2a80886978270182fd7bcbb))

### Code Refactoring

* **rsc:** remove top-level `transformHoistInlineDirective` export in favor of `@vitejs/plugin-rsc/transforms` ([#829](https://github.com/vitejs/vite-plugin-react/issues/829)) ([3122b0d](https://github.com/vitejs/vite-plugin-react/commit/3122b0d25e01206fb52e8c9eb30cc894126f02cf))

## <small>[0.4.28](https://github.com/vitejs/vite-plugin-react/compare/plugin-rsc@0.4.27...plugin-rsc@0.4.28) (2025-09-08)</small>
### Features

* **rsc:** support browser mode build ([#801](https://github.com/vitejs/vite-plugin-react/issues/801)) ([b81bf6a](https://github.com/vitejs/vite-plugin-react/commit/b81bf6ac8a273855c5e9f39d71a32d76fd31b61c))

### Bug Fixes

* **rsc:** support `rsc.loadModuleDevProxy` top-level config ([#825](https://github.com/vitejs/vite-plugin-react/issues/825)) ([d673dd0](https://github.com/vitejs/vite-plugin-react/commit/d673dd0a525a9baf6644a89f28cd1537847741bb))

### Miscellaneous Chores

* add AGENTS.md documentation for AI agent development guidance ([#820](https://github.com/vitejs/vite-plugin-react/issues/820)) ([d1627cb](https://github.com/vitejs/vite-plugin-react/commit/d1627cbdd20ac2ce1f91185ef0ba1be882a0186b))

### Tests

* **rsc:** test `useId` ([#818](https://github.com/vitejs/vite-plugin-react/issues/818)) ([768cfd3](https://github.com/vitejs/vite-plugin-react/commit/768cfd3c7fd956497ec5e39734c0c1a62a2a441c))
* **rsc:** test middleware mode ([#817](https://github.com/vitejs/vite-plugin-react/issues/817)) ([4672651](https://github.com/vitejs/vite-plugin-react/commit/467265104995f9b07058269f2905a78a9cc0c2ce))

## <small>[0.4.27](https://github.com/vitejs/vite-plugin-react/compare/plugin-rsc@0.4.26...plugin-rsc@0.4.27) (2025-09-01)</small>
### Features

* **rsc:** enable `buildApp` plugin hook by default for Vite 7 ([#815](https://github.com/vitejs/vite-plugin-react/issues/815)) ([0a02b83](https://github.com/vitejs/vite-plugin-react/commit/0a02b835efb8de7ff2f95008a5321738b9b6a0b0))
* **rsc:** support `UserConfig.rsc: RscPluginOptions` ([#810](https://github.com/vitejs/vite-plugin-react/issues/810)) ([07a64c2](https://github.com/vitejs/vite-plugin-react/commit/07a64c25ab056689c99ce348810aa721a7f1926b))

### Bug Fixes

* **deps:** update all non-major dependencies ([#809](https://github.com/vitejs/vite-plugin-react/issues/809)) ([437bab2](https://github.com/vitejs/vite-plugin-react/commit/437bab254d1f1fa3542dd335c6763ee36c8826be))
* **rsc:** delay `validateImportPlugin` setup ([#813](https://github.com/vitejs/vite-plugin-react/issues/813)) ([4da5810](https://github.com/vitejs/vite-plugin-react/commit/4da58106e9c2ba1258ff3f97e853324af24f4ed8))

### Documentation

* **rsc:** mention `@vitejs/plugin-rsc/types` ([#816](https://github.com/vitejs/vite-plugin-react/issues/816)) ([3568e89](https://github.com/vitejs/vite-plugin-react/commit/3568e890d21c8cc80ef901222f1f04ca0dbdc1c5))

### Miscellaneous Chores

* fix type in `README.md` ([#804](https://github.com/vitejs/vite-plugin-react/issues/804)) ([f9d7cd9](https://github.com/vitejs/vite-plugin-react/commit/f9d7cd96bdd86b63dc028daf6731860e13a5d3bf))

### Code Refactoring

* **rsc:** simplify `validateImportPlugin` ([#814](https://github.com/vitejs/vite-plugin-react/issues/814)) ([3969f86](https://github.com/vitejs/vite-plugin-react/commit/3969f8602cf43de95d6ae086a0612188d56a239d))

## <small>[0.4.26](https://github.com/vitejs/vite-plugin-react/compare/plugin-rsc@0.4.25...plugin-rsc@0.4.26) (2025-08-29)</small>
### Features

* **rsc:** enable server-chunk-based client chunks ([#794](https://github.com/vitejs/vite-plugin-react/issues/794)) ([377a273](https://github.com/vitejs/vite-plugin-react/commit/377a273b27d0996ae9d2be50a74dc372d91cdc9c))

### Bug Fixes

* **rsc:** use `req.originalUrl` for server handler ([#797](https://github.com/vitejs/vite-plugin-react/issues/797)) ([3250231](https://github.com/vitejs/vite-plugin-react/commit/3250231b7537daf6946a27ec8bd8dc47a646d034))

### Documentation

* **rsc:** how to use `@vitejs/plugin-rsc` as framework's `dependencies` ([#796](https://github.com/vitejs/vite-plugin-react/issues/796)) ([907b9d8](https://github.com/vitejs/vite-plugin-react/commit/907b9d8323e7a21160a58d328d6ac444e5fa31da))

### Miscellaneous Chores

* **rsc:** typo in viteRscAsyncHooks naming ([#793](https://github.com/vitejs/vite-plugin-react/issues/793)) ([95e4091](https://github.com/vitejs/vite-plugin-react/commit/95e4091dcb973506136bd1564000916e8a38c440))

### Code Refactoring

* **rsc:** organize internal plugins ([#791](https://github.com/vitejs/vite-plugin-react/issues/791)) ([d8cfdfa](https://github.com/vitejs/vite-plugin-react/commit/d8cfdfa1b8aca65fae2e555b0ae8a66eb9276ed6))

## <small>[0.4.25](https://github.com/vitejs/vite-plugin-react/compare/plugin-rsc@0.4.24...plugin-rsc@0.4.25) (2025-08-28)</small>
### Bug Fixes

* **rsc:** inject `AsyncLocalStorage` global via transform ([#785](https://github.com/vitejs/vite-plugin-react/issues/785)) ([2f255ad](https://github.com/vitejs/vite-plugin-react/commit/2f255ad694b976ff0b6f826f5fe8c27da5852df1))
* **rsc:** optimize `react-dom/static.edge` ([#786](https://github.com/vitejs/vite-plugin-react/issues/786)) ([e3bf733](https://github.com/vitejs/vite-plugin-react/commit/e3bf73356bf307d68e5e62c06987815afb1a1f44))
* **rsc:** propagate client reference invalidation to server ([#788](https://github.com/vitejs/vite-plugin-react/issues/788)) ([a8dc3fe](https://github.com/vitejs/vite-plugin-react/commit/a8dc3feade6fc64b1cfd851d90b39d4d7ba98b02))

### Miscellaneous Chores

* **deps:** update `@types/react-dom` to fix `formState` ([#782](https://github.com/vitejs/vite-plugin-react/issues/782)) ([af9139f](https://github.com/vitejs/vite-plugin-react/commit/af9139f0bf1e30d4ffbd23b065001b0284cfda05))

### Tests

* **rsc:** test `hydrateRoot(..., { formState })` ([#781](https://github.com/vitejs/vite-plugin-react/issues/781)) ([e622a6a](https://github.com/vitejs/vite-plugin-react/commit/e622a6a06b4d021430a42defe893353940931915))

## <small>[0.4.24](https://github.com/vitejs/vite-plugin-react/compare/plugin-rsc@0.4.23...plugin-rsc@0.4.24) (2025-08-25)</small>
### Features

* **rsc:** ability to merge client reference chunks ([#766](https://github.com/vitejs/vite-plugin-react/issues/766)) ([c40234e](https://github.com/vitejs/vite-plugin-react/commit/c40234ef079e5e27e86acf88c8c987db8bb1b16c))
* **rsc:** ability to merge client reference chunks based on server chunk usage ([#767](https://github.com/vitejs/vite-plugin-react/issues/767)) ([c69f0f6](https://github.com/vitejs/vite-plugin-react/commit/c69f0f6b834ac518f183b0a76851d17ddb7a81d0))

### Bug Fixes

* **deps:** update all non-major dependencies ([#773](https://github.com/vitejs/vite-plugin-react/issues/773)) ([9989897](https://github.com/vitejs/vite-plugin-react/commit/9989897fd102ba2d46bee0961e43aacb1e4f9436))
* **rsc:** fix client reference preload when group chunk re-exports client components from entry chunk ([#768](https://github.com/vitejs/vite-plugin-react/issues/768)) ([41e4bf5](https://github.com/vitejs/vite-plugin-react/commit/41e4bf586c7ebd81fba9e25e72c90386b5e88a4d))
* **rsc:** fix CSS HMR with `?url` ([#776](https://github.com/vitejs/vite-plugin-react/issues/776)) ([4c4879b](https://github.com/vitejs/vite-plugin-react/commit/4c4879b0c1080b536ac6521a7030691a06469b3a))
* **rsc:** normalize group chunk virtual id properly ([#770](https://github.com/vitejs/vite-plugin-react/issues/770)) ([9869e2c](https://github.com/vitejs/vite-plugin-react/commit/9869e2c7c51b3f001389255dbc40beafb76cac7b))

### Miscellaneous Chores

* **rsc:** custom client chunks example ([#765](https://github.com/vitejs/vite-plugin-react/issues/765)) ([6924db4](https://github.com/vitejs/vite-plugin-react/commit/6924db40f5cbfb9e02f4e4c5beacc2671f4df0ee))
* **rsc:** fix `useBuildAppHook: true` with cloudflare plugin ([#780](https://github.com/vitejs/vite-plugin-react/issues/780)) ([8fec8e3](https://github.com/vitejs/vite-plugin-react/commit/8fec8e3b79cce570fb369b6bddd35938ad2ec37a))

### Code Refactoring

* **rsc:** add `toRelativeId` util ([#771](https://github.com/vitejs/vite-plugin-react/issues/771)) ([d9da80f](https://github.com/vitejs/vite-plugin-react/commit/d9da80ffa804ea839a99e331b2dd33b9478a7d76))
* **rsc:** organize plugin utils ([#779](https://github.com/vitejs/vite-plugin-react/issues/779)) ([789e359](https://github.com/vitejs/vite-plugin-react/commit/789e3592d756227739b2285bda95a5d5dc9e5e93))

### Tests

* **rsc:** organize css tests ([#778](https://github.com/vitejs/vite-plugin-react/issues/778)) ([e71da84](https://github.com/vitejs/vite-plugin-react/commit/e71da842f89fdb0c549e874205e65601109f41b9))

## <small>[0.4.23](https://github.com/vitejs/vite-plugin-react/compare/plugin-rsc@0.4.22...plugin-rsc@0.4.23) (2025-08-23)</small>
### Bug Fixes

* **rsc:** replace `'rolldownVersion' in this.meta` with `'rolldownVersion' in vite` for Vite 6 compat ([#761](https://github.com/vitejs/vite-plugin-react/issues/761)) ([af4e16d](https://github.com/vitejs/vite-plugin-react/commit/af4e16da970f2808e0ab4484500f0a038c8b176a))

### Miscellaneous Chores

* **rsc:** remove custom `react-dom/server.edge` types ([#757](https://github.com/vitejs/vite-plugin-react/issues/757)) ([a7ca366](https://github.com/vitejs/vite-plugin-react/commit/a7ca366f57f97ea0ab540dce645095ed9efedce8))
* **rsc:** simplify react-router example ([#763](https://github.com/vitejs/vite-plugin-react/issues/763)) ([22f6538](https://github.com/vitejs/vite-plugin-react/commit/22f6538ea1536700da8588f4d9960787f51f1bcd))
* **rsc:** use `prerender` in ssg example ([#758](https://github.com/vitejs/vite-plugin-react/issues/758)) ([df8b800](https://github.com/vitejs/vite-plugin-react/commit/df8b80055c567b0248c506e2c57fb613d9da128f))

### Tests

* **rsc:** test vite 6 ([#762](https://github.com/vitejs/vite-plugin-react/issues/762)) ([a46bdf4](https://github.com/vitejs/vite-plugin-react/commit/a46bdf45712e144c07797844b31e98bec5154be4))

## <small>[0.4.22](https://github.com/vitejs/vite-plugin-react/compare/plugin-rsc@0.4.21...plugin-rsc@0.4.22) (2025-08-22)</small>
### Bug Fixes

* **rsc:** ensure `.js` suffix for internal virtual modules ([#744](https://github.com/vitejs/vite-plugin-react/issues/744)) ([bffc82e](https://github.com/vitejs/vite-plugin-react/commit/bffc82e12c3e8f369442eb4616db934d4bb10916))
* **rsc:** expose only `"use server"` as server functions ([#752](https://github.com/vitejs/vite-plugin-react/issues/752)) ([d2f2e71](https://github.com/vitejs/vite-plugin-react/commit/d2f2e716773a0c95c32f5e65f0a0d7b016fc3250))
* **rsc:** handle added/removed `"use client"` during dev ([#750](https://github.com/vitejs/vite-plugin-react/issues/750)) ([232be7b](https://github.com/vitejs/vite-plugin-react/commit/232be7bd65c7b0db8f6ecd41db6a97f47a9a9c26))
* **rsc:** include non-entry optimized modules for `optimizeDeps.exclude` suggestion ([#740](https://github.com/vitejs/vite-plugin-react/issues/740)) ([2640add](https://github.com/vitejs/vite-plugin-react/commit/2640add3bfc9d0709de590b76599da59a131e506))
* **rsc:** inject `__vite_rsc_importer_resources` import only once ([#742](https://github.com/vitejs/vite-plugin-react/issues/742)) ([5b28ba5](https://github.com/vitejs/vite-plugin-react/commit/5b28ba540cdeba511d7699df7331dec844893fc1))
* **rsc:** isolate plugin state per plugin instance ([#747](https://github.com/vitejs/vite-plugin-react/issues/747)) ([596c76b](https://github.com/vitejs/vite-plugin-react/commit/596c76bfb919b668694c3768cb1126f9dbf7f878))
* **rsc:** relax async function requirement for `"use server"` module directive ([#754](https://github.com/vitejs/vite-plugin-react/issues/754)) ([08986dd](https://github.com/vitejs/vite-plugin-react/commit/08986dd4d23d8881ed9852837508d64d38ff2129))

### Code Refactoring

* **rsc:** handle added/removed `"use server"` during dev ([#753](https://github.com/vitejs/vite-plugin-react/issues/753)) ([7542e6f](https://github.com/vitejs/vite-plugin-react/commit/7542e6f3b99054d065a8dc213a6ed62e3edde531))
* **rsc:** organize internal plugins ([#745](https://github.com/vitejs/vite-plugin-react/issues/745)) ([0a6cfdf](https://github.com/vitejs/vite-plugin-react/commit/0a6cfdf874b47cee511cf308b9dae08b123eac70))
* **rsc:** organize plugin utils ([#755](https://github.com/vitejs/vite-plugin-react/issues/755)) ([53b3f48](https://github.com/vitejs/vite-plugin-react/commit/53b3f485f6e06a34ddd70f3b1ffe35f4bebab3b3))
* **rsc:** remove `__fix_cloudflare` plugin ([#746](https://github.com/vitejs/vite-plugin-react/issues/746)) ([bec6c82](https://github.com/vitejs/vite-plugin-react/commit/bec6c829e84d9ed36330ce9a16b602c0d6b73cf1))
* **rsc:** simplify plugin state for server reference ([#751](https://github.com/vitejs/vite-plugin-react/issues/751)) ([9988f54](https://github.com/vitejs/vite-plugin-react/commit/9988f5494dd49e18a51fab9017a487da4843e4b0))

## <small>[0.4.21](https://github.com/vitejs/vite-plugin-react/compare/plugin-rsc@0.4.20...plugin-rsc@0.4.21) (2025-08-19)</small>
### Bug Fixes

* **deps:** update all non-major dependencies ([#729](https://github.com/vitejs/vite-plugin-react/issues/729)) ([ba0323c](https://github.com/vitejs/vite-plugin-react/commit/ba0323cfcd7343362e64f782c5aae02ed9ee3273))
* **rsc:** exclude CSS imports with special queries from automatic injection ([#580](https://github.com/vitejs/vite-plugin-react/issues/580)) ([71bb49c](https://github.com/vitejs/vite-plugin-react/commit/71bb49c7fe5c8362426d59ee8a99ea660b631b66))
* **rsc:** fix custom `root` ([#717](https://github.com/vitejs/vite-plugin-react/issues/717)) ([c7bc716](https://github.com/vitejs/vite-plugin-react/commit/c7bc716e54070a35263dad1a978635c48f6c1720))
* **rsc:** keep `import.meta.glob` during scan build for rolldown-vite ([#721](https://github.com/vitejs/vite-plugin-react/issues/721)) ([74ec0e0](https://github.com/vitejs/vite-plugin-react/commit/74ec0e0e0e21355884b0aff26ca0919404cef3f2))

### Documentation

* **rsc:** improve plugin-rsc README organization and clarity ([#723](https://github.com/vitejs/vite-plugin-react/issues/723)) ([e6d7392](https://github.com/vitejs/vite-plugin-react/commit/e6d7392f4c2b052db6ba719217641099cfa8f817))

### Miscellaneous Chores

* remove vite-plugin-inspect dependency from examples ([#730](https://github.com/vitejs/vite-plugin-react/issues/730)) ([feb5553](https://github.com/vitejs/vite-plugin-react/commit/feb55537d036dcd6f9008cb13a9748ca5ef57925))
* **rsc:** fix `examples/basic` on stackblitz ([#724](https://github.com/vitejs/vite-plugin-react/issues/724)) ([1abe044](https://github.com/vitejs/vite-plugin-react/commit/1abe044668a13d55ea5549c558f666baa6196f15))
* **rsc:** rework ssg example ([#713](https://github.com/vitejs/vite-plugin-react/issues/713)) ([28e723b](https://github.com/vitejs/vite-plugin-react/commit/28e723b6ad38c3aa15d6defb83c0b8acb6748f66))
* **rsc:** tweak React.cache example ([#725](https://github.com/vitejs/vite-plugin-react/issues/725)) ([cc1bcdf](https://github.com/vitejs/vite-plugin-react/commit/cc1bcdfce4323119d0d918f72226168abbfadb4f))
* **rsc:** use named imports ([#727](https://github.com/vitejs/vite-plugin-react/issues/727)) ([ba25233](https://github.com/vitejs/vite-plugin-react/commit/ba25233b3afafa20916ad35e4c7f1d3ecda0d0da))

### Tests

* **rsc:** fix invalid code ([#722](https://github.com/vitejs/vite-plugin-react/issues/722)) ([a39d837](https://github.com/vitejs/vite-plugin-react/commit/a39d8375cd0da1bd1e608894124bc7bfbffe6fa9))
* **rsc:** test assets ([#733](https://github.com/vitejs/vite-plugin-react/issues/733)) ([fd96308](https://github.com/vitejs/vite-plugin-react/commit/fd96308a6cde57a132b3d9e434e711aac15c6486))

## <small>[0.4.20](https://github.com/vitejs/vite-plugin-react/compare/plugin-rsc@0.4.19...plugin-rsc@0.4.20) (2025-08-13)</small>
### Bug Fixes

* **rsc:** deprecate opt-out `ignoredPackageWarnings` option in favor of ont-in `DEBUG` env ([#697](https://github.com/vitejs/vite-plugin-react/issues/697)) ([5d5edd4](https://github.com/vitejs/vite-plugin-react/commit/5d5edd4d896fe6d064dddd5a3cf76594b0b0171c))
* **rsc:** keep hoisted require order ([#706](https://github.com/vitejs/vite-plugin-react/issues/706)) ([ad7584a](https://github.com/vitejs/vite-plugin-react/commit/ad7584a29b02238d685504ff356515e6f78275dc))
* **rsc:** remove duplicate server css on initial render ([#702](https://github.com/vitejs/vite-plugin-react/issues/702)) ([3114e88](https://github.com/vitejs/vite-plugin-react/commit/3114e88bcd8303d7c42da29eb7215c54ed43ce0d))
* **rsc:** warn dual module of optimized and non-optimized client reference ([#705](https://github.com/vitejs/vite-plugin-react/issues/705)) ([e5c3517](https://github.com/vitejs/vite-plugin-react/commit/e5c351776e9a6269a37a171c830a902381af8011))

### Miscellaneous Chores

* **rsc:** fix csp example for Vite server ping SharedWorker ([#704](https://github.com/vitejs/vite-plugin-react/issues/704)) ([5b73cbe](https://github.com/vitejs/vite-plugin-react/commit/5b73cbe134466650a7aabc02dc794e7d6e35b135))
* **rsc:** update package.json for starter-cf-single ([#707](https://github.com/vitejs/vite-plugin-react/issues/707)) ([2d93ee4](https://github.com/vitejs/vite-plugin-react/commit/2d93ee42cf8b4b544fd09400f1c6ed1dfdb6652d))

### Code Refactoring

* move @vitejs/plugin-rsc to devDependencies in examples ([#699](https://github.com/vitejs/vite-plugin-react/issues/699)) ([a1f4311](https://github.com/vitejs/vite-plugin-react/commit/a1f4311f87d0f983b8332ab393514e0d71263374))

## <small>[0.4.19](https://github.com/vitejs/vite-plugin-react/compare/plugin-rsc@0.4.18...plugin-rsc@0.4.19) (2025-08-11)</small>
### Bug Fixes

* **rsc:** fix cjs default import on module runner ([#695](https://github.com/vitejs/vite-plugin-react/issues/695)) ([c329914](https://github.com/vitejs/vite-plugin-react/commit/c329914c572473d4f09261fa0eba77484e720d2e))
* **rsc:** replace `?v=` check with more robust `node_modules` detection ([#696](https://github.com/vitejs/vite-plugin-react/issues/696)) ([f0359c4](https://github.com/vitejs/vite-plugin-react/commit/f0359c4eca48ca6eb2ba98254a272949a13f149e))
* **rsc:** replace non-optimized server cjs warning with debug only log ([#698](https://github.com/vitejs/vite-plugin-react/issues/698)) ([a88fb2d](https://github.com/vitejs/vite-plugin-react/commit/a88fb2ded4c8b9f42f2fee70a482615f331122f4))

## <small>[0.4.18](https://github.com/vitejs/vite-plugin-react/compare/plugin-rsc@0.4.17...plugin-rsc@0.4.18) (2025-08-11)</small>
### Bug Fixes

* **deps:** update all non-major dependencies ([#694](https://github.com/vitejs/vite-plugin-react/issues/694)) ([5057858](https://github.com/vitejs/vite-plugin-react/commit/50578587472d23125980a46ff993fedaabca28d2))
* **react:** always skip react-compiler on non client envrionment ([#689](https://github.com/vitejs/vite-plugin-react/issues/689)) ([2f62dc0](https://github.com/vitejs/vite-plugin-react/commit/2f62dc0778e8c527c7951d6e35b0658a07f1e6fc))
* **rsc:** support cjs on module runner ([#687](https://github.com/vitejs/vite-plugin-react/issues/687)) ([7a92083](https://github.com/vitejs/vite-plugin-react/commit/7a92083eadb6ad8d92e6e560de414bc600e977c0))

### Miscellaneous Chores

* **rsc:** add .gitignore to create-vite example ([#686](https://github.com/vitejs/vite-plugin-react/issues/686)) ([6df7192](https://github.com/vitejs/vite-plugin-react/commit/6df71929ea5c2176408054bc40bcb8dfbb370018))
* **rsc:** mention deploy example ([#685](https://github.com/vitejs/vite-plugin-react/issues/685)) ([dea484a](https://github.com/vitejs/vite-plugin-react/commit/dea484ab8c740babab89da0f716bb929e57ba2af))

## <small>[0.4.17](https://github.com/vitejs/vite-plugin-react/compare/plugin-rsc@0.4.16...plugin-rsc@0.4.17) (2025-08-05)</small>
### Bug Fixes

* **deps:** update all non-major dependencies ([#670](https://github.com/vitejs/vite-plugin-react/issues/670)) ([61d777d](https://github.com/vitejs/vite-plugin-react/commit/61d777ddc8524256f890f43a2a78dbfbfd1e97ac))
* **rsc:** keep manually added link stylesheet during dev ([#663](https://github.com/vitejs/vite-plugin-react/issues/663)) ([ac20b31](https://github.com/vitejs/vite-plugin-react/commit/ac20b31279f6884169503ef6e5786639c93251df))
* **rsc:** optimize `use-sync-external-store` ([#674](https://github.com/vitejs/vite-plugin-react/issues/674)) ([556de15](https://github.com/vitejs/vite-plugin-react/commit/556de15191eb2dfa26d9c0ba396c219d4b4a2dd4))

### Documentation

* **rsc:** notes on CSS support ([#673](https://github.com/vitejs/vite-plugin-react/issues/673)) ([9b2741f](https://github.com/vitejs/vite-plugin-react/commit/9b2741f3dc3da8e9e2ef486ab8d7eaa317230f7d))

### Miscellaneous Chores

* **rsc:** tweak types and examples ([#682](https://github.com/vitejs/vite-plugin-react/issues/682)) ([7b07098](https://github.com/vitejs/vite-plugin-react/commit/7b07098746a672950f278ea7edffd04834133d1f))

### Code Refactoring

* **rsc:** update `@mjackson/node-fetch-server` to `@remix-run/node-fetch-server` ([#680](https://github.com/vitejs/vite-plugin-react/issues/680)) ([97b5f1b](https://github.com/vitejs/vite-plugin-react/commit/97b5f1b26c2260825447c7e9781f1b168bebbe62))

### Tests

* **rsc:** test `React.cache`  ([#668](https://github.com/vitejs/vite-plugin-react/issues/668)) ([26ad4ad](https://github.com/vitejs/vite-plugin-react/commit/26ad4adcb69affb8932151f245b25a8fcf95c85a))
* **rsc:** test shared module hmr ([#671](https://github.com/vitejs/vite-plugin-react/issues/671)) ([775ac61](https://github.com/vitejs/vite-plugin-react/commit/775ac6157ef7af545b4cb03ff116a01c7cffa815))

## <small>[0.4.16](https://github.com/vitejs/vite-plugin-react/compare/plugin-rsc@0.4.15...plugin-rsc@0.4.16) (2025-08-01)</small>
### Features

* merge `plugin-react-oxc` into `plugin-react` ([#609](https://github.com/vitejs/vite-plugin-react/issues/609)) ([133d786](https://github.com/vitejs/vite-plugin-react/commit/133d7865f42aa3376b5d3119fdb6a71eaf600275))
* **rsc:** add `useBuildAppHook` option to switch `plugin.buildApp` or `builder.buildApp` ([#653](https://github.com/vitejs/vite-plugin-react/issues/653)) ([83a5741](https://github.com/vitejs/vite-plugin-react/commit/83a57414169684bc705a5f6ca13cf097225117d8))
* **rsc:** support `client` environment as `react-server` ([#657](https://github.com/vitejs/vite-plugin-react/issues/657)) ([5df0070](https://github.com/vitejs/vite-plugin-react/commit/5df00707522ecbcda40f2c53c620f46b517e68e6))

### Bug Fixes

* **react:** use development jsx transform for `NODE_ENV=development` build ([#649](https://github.com/vitejs/vite-plugin-react/issues/649)) ([9ffd86d](https://github.com/vitejs/vite-plugin-react/commit/9ffd86df3c0cfc2060669cac7cc0b86144158b1b))
* **rsc:** avoid unnecessary server hmr due to tailwind module deps ([#658](https://github.com/vitejs/vite-plugin-react/issues/658)) ([c1383f8](https://github.com/vitejs/vite-plugin-react/commit/c1383f870137c0f152d7687250e8095635a1177c))

### Miscellaneous Chores

* **deps:** update all non-major dependencies ([#639](https://github.com/vitejs/vite-plugin-react/issues/639)) ([1a02ba7](https://github.com/vitejs/vite-plugin-react/commit/1a02ba7f4d3fe4a1696b43bc5161d6d466802faf))

### Code Refactoring

* **rsc:** move `writeManifest` inside `buildApp` hook ([#659](https://github.com/vitejs/vite-plugin-react/issues/659)) ([a34f8c5](https://github.com/vitejs/vite-plugin-react/commit/a34f8c537df2efc27d55a510bfd3597c639842f6))
* **rsc:** split encryption runtime exports ([#660](https://github.com/vitejs/vite-plugin-react/issues/660)) ([ff44ae4](https://github.com/vitejs/vite-plugin-react/commit/ff44ae49697e6ebca4ae4b241ab8337ebe659b5e))

### Tests

* **rsc:** port transform tests from waku ([#655](https://github.com/vitejs/vite-plugin-react/issues/655)) ([c602225](https://github.com/vitejs/vite-plugin-react/commit/c602225271d4acf462ba00f8d6d8a2e42492c5cd))
* **rsc:** split more independent tests ([#652](https://github.com/vitejs/vite-plugin-react/issues/652)) ([ac0cac7](https://github.com/vitejs/vite-plugin-react/commit/ac0cac7465cc94e91e8ac40269f36e91599b8162))

## <small>[0.4.15](https://github.com/vitejs/vite-plugin-react/compare/plugin-rsc@0.4.14...plugin-rsc@0.4.15) (2025-07-28)</small>
### Features

* **rsc:** show warning for non optimized cjs ([#635](https://github.com/vitejs/vite-plugin-react/issues/635)) ([da0a786](https://github.com/vitejs/vite-plugin-react/commit/da0a78607d18be534232fba5ea95bb96cc987449))

### Bug Fixes

* **rsc:** improve auto css heuristics ([#643](https://github.com/vitejs/vite-plugin-react/issues/643)) ([f0b4cff](https://github.com/vitejs/vite-plugin-react/commit/f0b4cff636558a27ed4e5527ed4ea68a2243e40e))

## <small>[0.4.14](https://github.com/vitejs/vite-plugin-react/compare/plugin-rsc@0.4.13...plugin-rsc@0.4.14) (2025-07-27)</small>
### Features

* **rsc:** validate `client-only` and `server-only` import during resolve ([#624](https://github.com/vitejs/vite-plugin-react/issues/624)) ([47d02d0](https://github.com/vitejs/vite-plugin-react/commit/47d02d0643cecc8243c72fddd9e125cc3d020847))

### Bug Fixes

* **rsc:** add `getEntrySource` assertion error message ([#633](https://github.com/vitejs/vite-plugin-react/issues/633)) ([4568556](https://github.com/vitejs/vite-plugin-react/commit/45685561d7e85cd6e2f77dc383cc6728d5fc916f))
* **rsc:** handle transform errors before server hmr ([#626](https://github.com/vitejs/vite-plugin-react/issues/626)) ([d28356f](https://github.com/vitejs/vite-plugin-react/commit/d28356f5caca2867ced9af3a02a3f441ff4a5238))

### Documentation

* **rsc:** fix jsdoc ([#623](https://github.com/vitejs/vite-plugin-react/issues/623)) ([73d457b](https://github.com/vitejs/vite-plugin-react/commit/73d457b2774c26a9fd1ec0f53aee8b4ff60dacd6))

### Miscellaneous Chores

* **deps:** update react-router ([#632](https://github.com/vitejs/vite-plugin-react/issues/632)) ([b077c4a](https://github.com/vitejs/vite-plugin-react/commit/b077c4a774ebe4a059902f3e0cb043c7194cceeb))

### Tests

* **rsc:** parallel e2e ([#628](https://github.com/vitejs/vite-plugin-react/issues/628)) ([24ddea4](https://github.com/vitejs/vite-plugin-react/commit/24ddea46d016311a8efe34314a4faa9d61af0d9d))
* **rsc:** split starter tests into multiple files ([#629](https://github.com/vitejs/vite-plugin-react/issues/629)) ([707f35b](https://github.com/vitejs/vite-plugin-react/commit/707f35bfe1fb047a453fca6281885bc1565303fc))

### Continuous Integration

* **rsc:** test react nightly ([#630](https://github.com/vitejs/vite-plugin-react/issues/630)) ([3e2f5a9](https://github.com/vitejs/vite-plugin-react/commit/3e2f5a9e03f56d1a218f030a71be72ef28b91a43))

## <small>[0.4.13](https://github.com/vitejs/vite-plugin-react/compare/plugin-rsc@0.4.12...plugin-rsc@0.4.13) (2025-07-24)</small>
### Features

* **rsc:** add support for `experimental.renderBuiltUrl` on assets metadata ([#612](https://github.com/vitejs/vite-plugin-react/issues/612)) ([5314ed6](https://github.com/vitejs/vite-plugin-react/commit/5314ed60572e2c89963e5a720d21bcad17687382))

### Bug Fixes

* **deps:** update all non-major dependencies ([#568](https://github.com/vitejs/vite-plugin-react/issues/568)) ([d14f31d](https://github.com/vitejs/vite-plugin-react/commit/d14f31d3bf8487346ae6f9db7e6ca7263c93066b))
* **deps:** update all non-major dependencies ([#593](https://github.com/vitejs/vite-plugin-react/issues/593)) ([9ce3b22](https://github.com/vitejs/vite-plugin-react/commit/9ce3b22e4bc7db28f549b9c9b9195d2bd82ff736))
* **rsc:** await handler to avoid unhandled rejection ([#576](https://github.com/vitejs/vite-plugin-react/issues/576)) ([fa60127](https://github.com/vitejs/vite-plugin-react/commit/fa60127be46d48ecd8a8b0d0e7e6751ed11303e2))
* **rsc:** ensure trailing slash of `BASE_URL` ([#589](https://github.com/vitejs/vite-plugin-react/issues/589)) ([fa1d260](https://github.com/vitejs/vite-plugin-react/commit/fa1d260ef384d986284aaec6e0984967f3b436ad))
* **rsc:** update rsc-html-stream v0.0.7 ([#578](https://github.com/vitejs/vite-plugin-react/issues/578)) ([df6a38e](https://github.com/vitejs/vite-plugin-react/commit/df6a38e42339cf5deecd3f1b6c0aa4dd838833c5))

### Documentation

* **rsc:** add `CONTRIBUTING.md` ([#613](https://github.com/vitejs/vite-plugin-react/issues/613)) ([4005dbe](https://github.com/vitejs/vite-plugin-react/commit/4005dbe1bb943b882d8199ef29ccaeb9d268784e))

### Miscellaneous Chores

* replace `build --app` with `build` in examples ([#572](https://github.com/vitejs/vite-plugin-react/issues/572)) ([7c564ff](https://github.com/vitejs/vite-plugin-react/commit/7c564ff4f290a554927f2eef600e82bffee16e6b))
* **rsc:** comment ([#599](https://github.com/vitejs/vite-plugin-react/issues/599)) ([b550b63](https://github.com/vitejs/vite-plugin-react/commit/b550b63fe7f6ef82588ff0d60389d11906c3cc4e))
* **rsc:** deprecate `@vitejs/plugin-rsc/extra` API ([#592](https://github.com/vitejs/vite-plugin-react/issues/592)) ([bd6a2a1](https://github.com/vitejs/vite-plugin-react/commit/bd6a2a1ff272c8550f92bc1530c7b28fb81e1c60))
* **rsc:** deprecate `rsc-html-stream` re-exports ([#602](https://github.com/vitejs/vite-plugin-react/issues/602)) ([8e0e8b6](https://github.com/vitejs/vite-plugin-react/commit/8e0e8b60c511f34df188a8e8b103cf273891d7ad))
* **rsc:** fix temporary references in examples ([#603](https://github.com/vitejs/vite-plugin-react/issues/603)) ([22e5398](https://github.com/vitejs/vite-plugin-react/commit/22e53987a5548d237fcbe61377bd1da6e86947ef))
* **rsc:** move comment ([#604](https://github.com/vitejs/vite-plugin-react/issues/604)) ([4d6c72f](https://github.com/vitejs/vite-plugin-react/commit/4d6c72f81d64972ac84735240d27516be81431f8))
* **rsc:** remove `@vite/plugin-rsc/extra` API usages from examples ([#596](https://github.com/vitejs/vite-plugin-react/issues/596)) ([87319bf](https://github.com/vitejs/vite-plugin-react/commit/87319bf94ddb07061a1a80d3eefbfadb980f7008))
* **rsc:** remove console.log ([#607](https://github.com/vitejs/vite-plugin-react/issues/607)) ([2a7ff5c](https://github.com/vitejs/vite-plugin-react/commit/2a7ff5c93e600b06aafc7ce1a6d8a11c2ad4cf2e))
* **rsc:** tweak changelog ([#570](https://github.com/vitejs/vite-plugin-react/issues/570)) ([8804446](https://github.com/vitejs/vite-plugin-react/commit/88044469a6399c8a1d909b564f6ddc039782c066))
* **rsc:** update React Router RSC references ([#581](https://github.com/vitejs/vite-plugin-react/issues/581)) ([d464e8f](https://github.com/vitejs/vite-plugin-react/commit/d464e8fc9e8e14bdc84051de9ffacec16317d2ae))

### Tests

* **rsc:** add more basic tests to starter ([#600](https://github.com/vitejs/vite-plugin-react/issues/600)) ([d7fcdd8](https://github.com/vitejs/vite-plugin-react/commit/d7fcdd8550a7a11da01887cbf48a646af898b7f1))
* **rsc:** add SSR thenable workaround in examples ([#591](https://github.com/vitejs/vite-plugin-react/issues/591)) ([bfd434f](https://github.com/vitejs/vite-plugin-react/commit/bfd434f7fdd063ad017aa3c3a41e42983efc0ef4))
* **rsc:** add transitive cjs dep example ([#611](https://github.com/vitejs/vite-plugin-react/issues/611)) ([2a81b90](https://github.com/vitejs/vite-plugin-react/commit/2a81b9015286558c1463ab8079a7a6e40a82a5c6))
* **rsc:** refactor variant tests ([#601](https://github.com/vitejs/vite-plugin-react/issues/601)) ([5167266](https://github.com/vitejs/vite-plugin-react/commit/5167266aff6671065cf5b49cf8ada3d0ace2bbb4))
* **rsc:** remove global unhandled error handlers ([#597](https://github.com/vitejs/vite-plugin-react/issues/597)) ([c5f0bab](https://github.com/vitejs/vite-plugin-react/commit/c5f0babdc06c813bbef08d3c44ee696789416116))
* **rsc:** support `fs:cp` command in `setupInlineFixture` ([#621](https://github.com/vitejs/vite-plugin-react/issues/621)) ([d9cb926](https://github.com/vitejs/vite-plugin-react/commit/d9cb92650b217abba4144d62737c5c696b55d0bb))
* **rsc:** test build with `NODE_ENV=development` and vice versa ([#606](https://github.com/vitejs/vite-plugin-react/issues/606)) ([e8fa2d0](https://github.com/vitejs/vite-plugin-react/commit/e8fa2d0b4cb6e1dd3132fe8b7f45529a74d9be03))
* **rsc:** test module runner `hmr: false` ([#595](https://github.com/vitejs/vite-plugin-react/issues/595)) ([7223093](https://github.com/vitejs/vite-plugin-react/commit/7223093d793242f3d1ef313bbfec692499f0659e))

## <small>[0.4.12](https://github.com/vitejs/vite-plugin-react/compare/plugin-rsc@0.4.11...plugin-rsc@0.4.12) (2025-07-14)</small>
### Features

* **rsc:** support regex directive for `transformHoistInlineDirective` ([#527](https://github.com/vitejs/vite-plugin-react/issues/527)) ([b598bb5](https://github.com/vitejs/vite-plugin-react/commit/b598bb57d6a7d76bb4ce41ae5990913461949ec3))

### Bug Fixes

* **rsc:** support setups without an SSR environment ([#562](https://github.com/vitejs/vite-plugin-react/issues/562)) ([0fc7fcd](https://github.com/vitejs/vite-plugin-react/commit/0fc7fcdae31568dcd2568a10333ad1e79e2d5176))

## <small>[0.4.11](https://github.com/vitejs/vite-plugin-react/compare/plugin-rsc@0.4.10...plugin-rsc@0.4.11) (2025-07-07)</small>
### Miscellaneous Chores

* fix rsc release ([#543](https://github.com/vitejs/vite-plugin-react/issues/543)) ([58c8bfd](https://github.com/vitejs/vite-plugin-react/commit/58c8bfd1f4e9584d81cb5e85aa466119fd72bbbc))

## <small>0.4.10 (2025-07-07)</small>
### Features

* add `@vitejs/plugin-rsc` ([#521](https://github.com/vitejs/vite-plugin-react/issues/521)) ([0318334](https://github.com/vitejs/vite-plugin-react/commit/03183346630c73fa58ca4d403785a36913535bb6))

### Bug Fixes

* **deps:** update all non-major dependencies ([#540](https://github.com/vitejs/vite-plugin-react/issues/540)) ([cfe2912](https://github.com/vitejs/vite-plugin-react/commit/cfe29122a8eec6c1e2ed9999531237dbce140e60))
* return `Plugin[]` instead of `PluginOption[]` ([#537](https://github.com/vitejs/vite-plugin-react/issues/537)) ([11f56d6](https://github.com/vitejs/vite-plugin-react/commit/11f56d63a9ed082137732211db556c784cadb523))

## v0.4.10-alpha.1 (2025-07-04)

- feat: add `@vitejs/plugin-rsc` ([#521](https://github.com/vitejs/vite-plugin-react/pull/521))

---

Older versions were released as [`@hi-ogawa/vite-rsc`](https://www.npmjs.com/package/@hiogawa/vite-rsc).

## v0.4.9 (2025-07-03)

- feat: re-export plugin from base exports entry ([#1125](https://github.com/hi-ogawa/vite-plugins/pull/1125))
- feat: re-export `transformHoistInlineDirective` ([#1122](https://github.com/hi-ogawa/vite-plugins/pull/1122))
- fix: don't copy vite manifest from rsc to client ([#1118](https://github.com/hi-ogawa/vite-plugins/pull/1118))

## v0.4.8 (2025-07-01)

- fix: copy all server assets to client by default and output `__vite_rsc_encryption_key` to fs directly ([#1102](https://github.com/hi-ogawa/vite-plugins/pull/1102))
- fix: stable client build ([#1094](https://github.com/hi-ogawa/vite-plugins/pull/1094))

## v0.4.7 (2025-06-28)

- feat: re-export `encodeReply` and `createTemporaryReferenceSet` from `react-server-dom/client` in `rsc` ([#1089](https://github.com/hi-ogawa/vite-plugins/pull/1089))
- chore: add `use cache` example ([#1089](https://github.com/hi-ogawa/vite-plugins/pull/1089))
- refactor: output code without indent ([#1087](https://github.com/hi-ogawa/vite-plugins/pull/1087))

## v0.4.6 (2025-06-27)

- fix: correctly resolve server function created by 3rd party package during dev ([#1067](https://github.com/hi-ogawa/vite-plugins/pull/1067))
- fix: correctly resolve client boundary created by server package during dev ([#1050](https://github.com/hi-ogawa/vite-plugins/pull/1050))
- fix: copy only css assets from server build to client build by default ([#1072](https://github.com/hi-ogawa/vite-plugins/pull/1072))
- fix: fix single quote string in `loadModule('ssr', 'index')` ([#1064](https://github.com/hi-ogawa/vite-plugins/pull/1064))
- fix: stabilize server build by externalizing encryption key file ([#1069](https://github.com/hi-ogawa/vite-plugins/pull/1069))
- fix: check build instead of `import.meta.env.DEV` ([#1083](https://github.com/hi-ogawa/vite-plugins/pull/1083))
- perf: strip code during scan build ([#1066](https://github.com/hi-ogawa/vite-plugins/pull/1066))
- feat: support preserving client reference original value ([#1078](https://github.com/hi-ogawa/vite-plugins/pull/1078))
- feat: add `enableActionEncryption` option for debugging purpose ([#1084](https://github.com/hi-ogawa/vite-plugins/pull/1084))
- feat: add `ignoredClientInServerPackageWarning` option ([#1065](https://github.com/hi-ogawa/vite-plugins/pull/1065))

## v0.4.5 (2025-06-22)

- feat: rsc css transform for default export identifier ([#1046](https://github.com/hi-ogawa/vite-plugins/pull/1046))
- feat: add `import.meta.viteRsc.loadBootstrapScriptContent` ([#1042](https://github.com/hi-ogawa/vite-plugins/pull/1042))
- fix: only include jsx/tsx for rsc css export transform ([#1034](https://github.com/hi-ogawa/vite-plugins/pull/1034))
- fix: ensure server-only and client-only not externalized ([#1045](https://github.com/hi-ogawa/vite-plugins/pull/1045))
- fix: use static import for `loadCss` virtuals during build ([#1043](https://github.com/hi-ogawa/vite-plugins/pull/1043))

## v0.4.4 (2025-06-20)

- feat: automatic rsc css export transform ([#1030](https://github.com/hi-ogawa/vite-plugins/pull/1030))
- feat: add plugin to workaround cloudflare error ([#1014](https://github.com/hi-ogawa/vite-plugins/pull/1014))
- feat: add load module dev proxy ([#1012](https://github.com/hi-ogawa/vite-plugins/pull/1012))
- feat: add `serverHandler` option to allow using ssr environment as main handler  ([#1008](https://github.com/hi-ogawa/vite-plugins/pull/1008))
- feat: support `loadModule(environment, entry)` ([#1007](https://github.com/hi-ogawa/vite-plugins/pull/1007))
- refactor: tweak renderHtml types and naming ([#1029](https://github.com/hi-ogawa/vite-plugins/pull/1029))

## v0.4.3 (2025-06-18)

- feat: add rsc css export transform helper ([#1002](https://github.com/hi-ogawa/vite-plugins/pull/1002))
- feat: support `loadCss(importer)` ([#1001](https://github.com/hi-ogawa/vite-plugins/pull/1001))

## v0.4.2 (2025-06-17)

- fix: allow custom `outDir` + chore: cloudflare single worker setup ([#990](https://github.com/hi-ogawa/vite-plugins/pull/990))
- fix: transform `__webpack_require__` global ([#980](https://github.com/hi-ogawa/vite-plugins/pull/980))
- fix: inline and optimize react deps in ssr environment ([#982](https://github.com/hi-ogawa/vite-plugins/pull/982))
- refactor: resolve self runtime import instead of `dedupe` ([#975](https://github.com/hi-ogawa/vite-plugins/pull/975))
- refactor: emit assets manifest during `writeBundle` ([#972](https://github.com/hi-ogawa/vite-plugins/pull/972))
- refactor: use `../` instead of `./../` path in output ([#963](https://github.com/hi-ogawa/vite-plugins/pull/963))

## v0.4.1 (2025-06-15)

- fix: re-publish to fix vendored dependency

## v0.4.0 (2025-06-15)

- refactor!: rework multi environment API (bootstrap script) ([#958](https://github.com/hi-ogawa/vite-plugins/pull/958))
- refactor!: rework multi environment API (ssr module) ([#957](https://github.com/hi-ogawa/vite-plugins/pull/957))
- refactor!: simplify plugin options in favor of `rollupOptions.input` ([#956](https://github.com/hi-ogawa/vite-plugins/pull/956))
- feat: expose `rsc-html-stream` utils ([#950](https://github.com/hi-ogawa/vite-plugins/pull/950))
- fix: fix missing rsc css on build ([#949](https://github.com/hi-ogawa/vite-plugins/pull/949))

## v0.3.4 (2025-06-12)

- fix: fix internal import to allow stable react vendor chunk ([#824](https://github.com/hi-ogawa/vite-plugins/pull/824))
- fix: compat for old react plugin ([#939](https://github.com/hi-ogawa/vite-plugins/pull/939))

## v0.3.3 (2025-06-12)

- feat: support rolldown-vite ([#931](https://github.com/hi-ogawa/vite-plugins/pull/931))
- fix: allow usage without react plugin ([#934](https://github.com/hi-ogawa/vite-plugins/pull/934))
- chore: docs ([#921](https://github.com/hi-ogawa/vite-plugins/pull/921))

## v0.3.2 (2025-06-10)

- feat: auto initialize ([#925](https://github.com/hi-ogawa/vite-plugins/pull/925))
- fix: emit assets manifest only in server build ([#929](https://github.com/hi-ogawa/vite-plugins/pull/929))
- refactor: inline react-server-dom in ssr (2) ([#927](https://github.com/hi-ogawa/vite-plugins/pull/927))
- chore: add `@cloudflare/vite-plugin` example ([#926](https://github.com/hi-ogawa/vite-plugins/pull/926))

## v0.3.1 (2025-06-06)

- refactor: vendor react-server-dom ([#854](https://github.com/hi-ogawa/vite-plugins/pull/854))

## v0.3.0 (2025-06-05)

- feat!: rsc css code split ([#876](https://github.com/hi-ogawa/vite-plugins/pull/876))
- feat: encrypt closure bind values ([#897](https://github.com/hi-ogawa/vite-plugins/pull/897))
- fix: client element as bound arg encryption ([#905](https://github.com/hi-ogawa/vite-plugins/pull/905))
- fix: throw on client reference call on server ([#900](https://github.com/hi-ogawa/vite-plugins/pull/900))

## v0.2.4 (2025-05-26)

- fix: fix stale css import in non-boundary client module ([#887](https://github.com/hi-ogawa/vite-plugins/pull/887))
- fix: fix non-client-boundary client module hmr in tailwind example ([#886](https://github.com/hi-ogawa/vite-plugins/pull/886))

## v0.2.3 (2025-05-22)

- fix: support Windows ([#884](https://github.com/hi-ogawa/vite-plugins/pull/884))
- fix: remove stale ssr styles during dev ([#879](https://github.com/hi-ogawa/vite-plugins/pull/879))
- fix: add `vary` header to avoid rsc payload on tab re-open ([#877](https://github.com/hi-ogawa/vite-plugins/pull/877))

## v0.2.2 (2025-05-18)

- fix: emit server assets and copy to client ([#861](https://github.com/hi-ogawa/vite-plugins/pull/861))
- fix: css modules hmr ([#860](https://github.com/hi-ogawa/vite-plugins/pull/860))
- fix: fix `collectCssByUrl` error ([#856](https://github.com/hi-ogawa/vite-plugins/pull/856))
- fix: show invalid transform error with code frame ([#871](https://github.com/hi-ogawa/vite-plugins/pull/871))
- perf: preload client reference deps before non-cached import ([#850](https://github.com/hi-ogawa/vite-plugins/pull/850))

## v0.2.1 (2025-05-13)

- feat: automatic client package heuristics ([#830](https://github.com/hi-ogawa/vite-plugins/pull/830))
- fix: add browser entry to  `optimizeDeps.entries` ([#846](https://github.com/hi-ogawa/vite-plugins/pull/846))
- fix: resolve self package from project root ([#845](https://github.com/hi-ogawa/vite-plugins/pull/845))
- refactor: use `rsc-html-stream` ([#843](https://github.com/hi-ogawa/vite-plugins/pull/843))

## v0.2.0 (2025-05-12)

- feat: apply tree-shaking to all client references (2nd approach) ([#838](https://github.com/hi-ogawa/vite-plugins/pull/838))
- feat: support nonce ([#813](https://github.com/hi-ogawa/vite-plugins/pull/813))
- feat: support css in rsc environment ([#825](https://github.com/hi-ogawa/vite-plugins/pull/825))
- feat: support css in client references ([#823](https://github.com/hi-ogawa/vite-plugins/pull/823))
- fix: handle html escape and binary data in ssr rsc payload ([#839](https://github.com/hi-ogawa/vite-plugins/pull/839))
- fix: wrap virtual to workaround module runner entry issues ([#832](https://github.com/hi-ogawa/vite-plugins/pull/832))
- fix: scan build in two environments ([#820](https://github.com/hi-ogawa/vite-plugins/pull/820))
- refactor: simplify client reference mapping ([#836](https://github.com/hi-ogawa/vite-plugins/pull/836))
- refactor!: remove `entries.css` ([#831](https://github.com/hi-ogawa/vite-plugins/pull/831))
- refactor: client reference ssr preinit/preload via proxy and remove `prepareDestination` ([#828](https://github.com/hi-ogawa/vite-plugins/pull/828))
- refactor: tweak asset links api ([#826](https://github.com/hi-ogawa/vite-plugins/pull/826))

## v0.1.1 (2025-05-07)

- fix: statically import client references virtual ([#815](https://github.com/hi-ogawa/vite-plugins/pull/815))
- fix: fix base for findSourceMapURL ([#812](https://github.com/hi-ogawa/vite-plugins/pull/812))
- fix: fix module runner line offset in `findSourceMapURL` ([#810](https://github.com/hi-ogawa/vite-plugins/pull/810))

## v0.1.0 (2025-05-01)

- feat: support `findSourceMapURL` for `createServerReference` ([#796](https://github.com/hi-ogawa/vite-plugins/pull/796))
- feat: support `findSourceMapURL` for component stack and replay logs ([#779](https://github.com/hi-ogawa/vite-plugins/pull/779))
- feat: support temporary references ([#776](https://github.com/hi-ogawa/vite-plugins/pull/776))
- feat: support custom base ([#775](https://github.com/hi-ogawa/vite-plugins/pull/775))
- feat: refactor assets manifest and expose it to rsc build ([#767](https://github.com/hi-ogawa/vite-plugins/pull/767))
- feat: ssr modulepreload only for build ([#763](https://github.com/hi-ogawa/vite-plugins/pull/763))
- feat: tree shake unused reference exports ([#761](https://github.com/hi-ogawa/vite-plugins/pull/761))
- feat: re-export react-server-dom ([#744](https://github.com/hi-ogawa/vite-plugins/pull/744))
- feat: support css entry ([#737](https://github.com/hi-ogawa/vite-plugins/pull/737))
- feat wrap client packages in virtual (support `clientPackages` options) ([#718](https://github.com/hi-ogawa/vite-plugins/pull/718))
- feat: modulepreload client reference on ssr ([#703](https://github.com/hi-ogawa/vite-plugins/pull/703))
- feat: create vite-rsc ([#692](https://github.com/hi-ogawa/vite-plugins/pull/692))
