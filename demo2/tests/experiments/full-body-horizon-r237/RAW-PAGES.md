# Portable raw r237 delta (not deployed)

Resolve source commit `9aae4f6db6785c8f57342263239c1b55cbe0659f`. The unbuilt `demo2/index.html` has Git blob `5c7b9557c2dbd582dc238c2284d0933470748328` and SHA256 `13e19577f875f485b16935aae3a646bfeb5420257bfed370dd9c57145256673e`. `raw-optional-swap.patch` touches **only** that HTML in a throwaway copy; `raw-optional-swap.cjs` is the equivalent exact-hash-pinned transformer. Both retain localhost-only gating. Neither is permission to enable the option, remove the gate, or publish anything.

Verified local commands equivalent to the Demo part of the actual Pages workflow, without touching Lab or Official build stages:

```sh
# from a clean throwaway checkout/copy of the source commit above
git apply --check /path/to/this/archive/raw-optional-swap.patch
cp -a demo2 /tmp/onestride-r237-built-stock
python3 ops/build-stride-demo-catalogue.py /tmp/onestride-r237-built-stock
sed -i 's|coach-demo2-|stride-demo-current-|g' /tmp/onestride-r237-built-stock/sw.js

cp -a demo2 /tmp/onestride-r237-built-candidate
node /path/to/this/archive/raw-optional-swap.cjs demo2/index.html /tmp/onestride-r237-built-candidate/index.html
python3 ops/build-stride-demo-catalogue.py /tmp/onestride-r237-built-candidate
sed -i 's|coach-demo2-|stride-demo-current-|g' /tmp/onestride-r237-built-candidate/sw.js
sha256sum /tmp/onestride-r237-built-{stock,candidate}/{index.html,sw.js}
```

| Artifact | SHA256 |
| --- | --- |
| Stock RAW index | `13e19577f875f485b16935aae3a646bfeb5420257bfed370dd9c57145256673e` |
| Candidate RAW index | `9989e5039f5983726c4b54e2b1a6fbd6a6e25c475ac6077b9fbc9867a58b4691` |
| Stock built index (verified identical to public r237 bytes) | `87300d44d52853863ae602f89bb4760333965ff3535f05f5bf07029ab40a003d` |
| Candidate built index (verified identical to isolated Chromium candidate bytes) | `4c816decb9593c9150c97bc82cafd96b17dcb832d77c6a951dd01c2e085361af` |
| Built SW, unchanged in both builds | `a8817fb672983fc5095c65267fc1618c4c424c583e7b63678d183765fe15e2ef` |

If combining after another local coach delta, verify that the final allocator still preserves the exact `strideNoticeWithoutDirectTarget` result and that both policies cannot offer different actions for the same workout. Re-run the union of native and analytical tests against that separately built combined artifact. This isolated proof is not evidence that a combination is safe or ready to publish.
