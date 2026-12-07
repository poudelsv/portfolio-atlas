const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const vm = require('node:vm');

const context = vm.createContext({ Blob, URL, URLSearchParams });
for (const file of ['landing-data', 'resume-variants', 'resume-document']) {
  const source = readFileSync(path.join(__dirname, '../dist', file + '.js'), 'utf8');
  vm.runInContext(source, context, { filename: file + '.js' });
}
const { variants, data, createPdf } = vm.runInContext(
  '({ variants: resumeVariants, data: landingData, createPdf: createResumePdf })',
  context,
);

test('résumé links and employer referrals resolve with explicit choices taking precedence', () => {
  const pick = variants.initialProfile;
  assert.equal(pick('?focus=finance-ai', 'https://www.delta.com/'), 'finance-ai');
  assert.equal(pick('?company=American+Airlines', ''), 'american-airlines');
  assert.equal(pick('?company=pwc', ''), 'audit-risk');
  assert.equal(pick('', 'https://news.delta.com/'), 'delta-air-lines');
  assert.equal(pick('', 'https://www.aa.com/'), 'american-airlines');
  assert.equal(pick('', 'https://delta.com.example.org/'), 'general');
  assert.equal(pick('?focus=__proto__', ''), 'general');
});

test('each résumé contains distinct content that fits the single-page generator', async () => {
  const headlines = new Set();
  for (const key of Object.keys(variants.profiles)) {
    const rows = variants.content(key, data);
    assert.ok(rows.every(row => typeof row.text === 'string' && row.text.trim()), key);
    headlines.add(rows[1].text);
    const contact = rows.find(row => row.style === 'contact');
    assert.match(contact.text, /^Open to relocate \| sauravpoudel071@gmail\.com/);
    assert.doesNotMatch(contact.text, /Cincinnati/);
    assert.deepEqual(Array.from(rows.filter(row => row.style === 'heading'), row => row.text), [
      'Technical Skills', 'Experience', 'Projects', 'Education', 'Certifications & Affiliations',
    ]);
    assert.ok(rows.some(row => row.style === 'entry' && row.date));
    const pdf = createPdf(rows);
    assert.equal(pdf.type, 'application/pdf');
    assert.match(await pdf.text(), /\/Type \/Pages \/Kids \[3 0 R\] \/Count 1/);
  }
  assert.equal(headlines.size, Object.keys(variants.profiles).length);
  const projectTitles = key => Array.from(variants.content(key, data), row => row.text);
  assert.ok(projectTitles('finance-ai').includes('Geospatial Dynamic Pricing & Financial Planning'));
  assert.ok(projectTitles('machine-learning').includes('Adult Census Income Classification (coursework)'));
  assert.ok(projectTitles('data-science').includes('Diabetes Progression Regression (coursework)'));
  assert.ok(projectTitles('american-airlines').includes('Aircraft-on-Ground Risk Command Center'));
});
