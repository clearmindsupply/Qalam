import sys, markdown
src, out = sys.argv[1], sys.argv[2]
body = markdown.markdown(open(src, encoding='utf-8').read(), extensions=['fenced_code','tables','sane_lists'])
css = """
body{margin:0;background:#fff;color:#1f2328;font-family:-apple-system,'Segoe UI','Noto Sans','Liberation Sans',Helvetica,Arial,sans-serif;font-size:16px;line-height:1.5}
main{max-width:830px;margin:24px auto;padding:32px;border:1px solid #d1d9e0;border-radius:6px}
h1{font-size:2em;border-bottom:1px solid #d1d9e0;padding-bottom:.3em;margin:0 0 16px}
h2{font-size:1.5em;border-bottom:1px solid #d1d9e0;padding-bottom:.3em;margin:24px 0 16px}
h3{font-size:1.25em;margin:24px 0 16px}
p,ul,ol,pre{margin:0 0 16px} ul,ol{padding-left:2em}
code{font-family:'Liberation Mono',monospace;font-size:85%;background:#eff1f3;padding:.2em .4em;border-radius:6px}
pre{background:#f6f8fa;padding:16px;overflow:auto} pre code{background:none;padding:0}
a{color:#0969da}
"""
open(out,'w',encoding='utf-8').write(f'<!doctype html><meta charset="utf-8"><style>{css}</style><main>{body}</main>')
