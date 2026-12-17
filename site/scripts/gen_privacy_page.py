#!/usr/bin/env python3
"""Generate site/src/pages/privacy-policy.astro from the XITASO reference HTML.

Reads site/public/XITASO-Privacy-Policy-EN.html, extracts the <main> content,
adapts it (drops the cookie-settings buttons that only work on xitaso.com,
keeps everything else verbatim) and wraps it in the site's BaseLayout with the
same .legal styling as the legal-notice page.
"""
import re

REF = '/home/joomarcoscampos/projects/uncertainty_quant/site/public/XITASO-Privacy-Policy-EN.html'
OUT = '/home/joomarcoscampos/projects/uncertainty_quant/site/src/pages/privacy-policy.astro'

text = open(REF, encoding='utf-8').read()
m = re.search(r'<main[^>]*>(.*)</main>', text, re.DOTALL)
body = m.group(1) if m else text

# Collapse the excessive blank lines from the reference export.
body = re.sub(r'\n{3,}', '\n\n', body).strip()

# Remove the "Change/Edit data protection settings" buttons: they are wired to
# a consent manager that only exists on xitaso.com, not on this static site.
body = re.sub(r'<a data-cookie-settings[^>]*>.*?</a>\n?', '', body, flags=re.DOTALL)

# The intro paragraph references xitaso.com specifically; keep it verbatim
# since the policy text is the official XITASO one, as requested.

page = f'''---
// privacy-policy.astro — Privacy Policy page.
// Linked only from the bottom bar (not in the side menu).
// Content follows the official XITASO data privacy statement
// (XITASO-Privacy-Policy-EN.html, last update: October 2026).
import BaseLayout from '../layouts/BaseLayout.astro';
---

<BaseLayout
	title="Privacy Policy"
	description="Privacy policy for the XUQ Explorer website."
	currentPath="/privacy-policy"
>
	<article class="legal">
		<header class="legal__header">
			<h1>Information on Data Privacy</h1>
		</header>

		<section class="legal__box">
{body}
		</section>
	</article>
</BaseLayout>

<style>
	.legal {{
		max-width: 48rem;
		margin: 0 auto;
	}}
	.legal__header h1 {{
		text-align: center;
		color: var(--color-text);
	}}
	.legal__box {{
		padding: var(--space-6);
		border: 1px solid var(--color-border);
		border-radius: var(--radius-md);
		background: var(--color-surface);
	}}
	.legal__box h2 {{
		font-size: var(--text-lg);
		color: var(--color-text);
		margin-top: var(--space-5);
	}}
	.legal__box p {{
		color: var(--color-text);
	}}
	.legal__box a {{
		color: var(--color-link);
	}}
	.legal__box a:hover {{
		color: var(--color-link-hover);
	}}
	.legal__box ul,
	.legal__box ol {{
		color: var(--color-text);
		padding-left: 1.5rem;
		margin: 0 0 var(--space-3);
	}}
</style>
'''

with open(OUT, 'w', encoding='utf-8') as f:
    f.write(page)

print(f'Wrote {OUT} ({len(page)} chars)')
