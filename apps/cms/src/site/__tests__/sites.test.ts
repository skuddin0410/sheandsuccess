import assert from 'node:assert/strict'
import { test } from 'node:test'

import { clean, imgOf } from '../../sites/common'
import { renderSection, withStories } from '../../sites/foundation/render'
import { validate } from '../../forms/validate'

const BASE = 'https://cms.example.ca'
const pic = { id: 4, alt: 'A woman', filename: 'a.jpeg', mimeType: 'image/jpeg', url: '/api/media/file/a.jpeg', width: 1500, height: 1000, filesize: 900_000, sizes: { card: { url: '/api/media/file/a-640.webp', width: 640 }, large: { url: '/api/media/file/a-1280.webp', width: 1280 } } }

test('Foundation sections: texts are escaped, links filtered, pictures filled', () => {
  const html = renderSection(
    {
      template: '<h1>⟦1⟧</h1><a href="⟦2:href⟧">⟦3⟧</a><img src="⟦4:src⟧" srcset="⟦4:srcset⟧" alt="⟦4:alt⟧"/>⟦9⟧',
      slots: [
        { key: '1', kind: 'text', text: 'Tom & <Jerry>' },
        { key: '2', kind: 'link', href: 'javascript:alert(1)' },
        { key: '3', kind: 'text', text: 'Go' },
        { key: '4', kind: 'image', image: pic, alt: '' },
      ],
    },
    BASE,
  )
  assert.match(html, /<h1>Tom &amp; &lt;Jerry&gt;<\/h1>/)
  assert.match(html, /href="#"/)
  assert.match(html, /src="https:\/\/cms\.example\.ca\/api\/media\/file\/a-1280\.webp"/)
  assert.match(html, /a-640\.webp 640w, .*a-1280\.webp 1280w, .*a\.jpeg 1500w/)
  assert.match(html, /alt="A woman"/)
  assert.ok(!html.includes('⟦'))
})

test('Foundation stories replace the sample cards', () => {
  const page = ['<div><!--ss:filter-->F<!--/ss:filter--><div class="blog12_list"><!--ss:list12-->SAMPLE<!--/ss:list12--></div></div>', '<!--ss:blog44--><section><!--ss:list44-->S2<!--/ss:list44--></section><!--/ss:blog44-->']
  const s = { slug: 'a', title: 'T', summary: 'S', category: 'News', minutes: 2, image: '', alt: '' }
  const out = withStories(page, [s])
  assert.ok(!out.join('').includes('SAMPLE') && !out.join('').includes('F<'))
  assert.ok(out.join('').includes('/stories/a'))
  assert.ok(!out.join('').includes('<section>'), 'second list hidden with four stories or fewer')
  assert.deepEqual(withStories(page, []), page)
})

test('Awards data: pictures become Img, ids go', () => {
  const out = clean({ id: 1, hero: { image: pic, heading: 'H' }, list: [{ id: 'x', text: 't' }] }, BASE) as any
  assert.equal(out.hero.image.src, `${BASE}/api/media/file/a-1280.webp`)
  assert.deepEqual(out.list, [{ text: 't' }])
  assert.equal(imgOf(null, BASE), null)
})

test('Awards forms are validated with messages for each box', () => {
  const r = validate('awards-sponsorship', { email: 'bad' } as any)
  assert.equal(r.ok, false)
  if (!r.ok) {
    assert.equal(r.fields?.company, 'Enter your organization.')
    assert.equal(r.fields?.email, 'Enter a valid email address, like name@example.com.')
  }
  const ok = validate('awards-contact', { firstName: 'A', lastName: 'B', email: 'a@b.ca', topic: 'Other', message: 'Hello there team', privacyConsent: true } as any)
  assert.equal(ok.ok, true)
  assert.equal(validate('foundation-signup', { email: 'x@y.ca' } as any).ok, true)
})
