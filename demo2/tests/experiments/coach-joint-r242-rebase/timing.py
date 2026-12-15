"""Harness helper; no timing result is recorded here.
Call with a Playwright Chromium page on a known positive J4 before opening any preview.
It samples synchronous preview-handler time, not render-paint or physical mobile CPU.
"""
import math

def preview_p75(ctx, page, n=20):
    cdp=ctx.new_cdp_session(page)
    report={}
    for rate in (1,4):
        cdp.send('Emulation.setCPUThrottlingRate',{'rate':rate})
        for enabled in (False,True):
            samples=page.evaluate("""cfg=>{
              window.strideWeekQaOptIn=cfg.enabled;
              return Array.from({length:cfg.n},()=>{
                document.getElementById('strideUpcomingSession')?.close();
                const t=performance.now();strideUpcomingSession();
                const ms=performance.now()-t, dlg=document.getElementById('strideUpcomingSession');
                const shown=!!dlg?.querySelector('[data-stride-joint-start]');
                dlg?.close();return {ms,shown};
              });
            }""",{'enabled':enabled,'n':n})
            assert all(x['shown']==enabled for x in samples), 'not the known eligible current preview'
            times=sorted(x['ms'] for x in samples[2:])
            report[(rate,enabled)]={'raw':samples,'p75':times[math.ceil(.75*len(times))-1]}
    cdp.send('Emulation.setCPUThrottlingRate',{'rate':1})
    page.evaluate('window.strideWeekQaOptIn=false')
    return report
