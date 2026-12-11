# Technical SEO Audit Report — {{PAGE_TITLE}}

**Source:** `{{SOURCE_URL_OR_FILE}}`  
**Overall Score:** **{{SCORE}}/100** (Grade {{GRADE}})  
**Audited At:** {{AUDITED_AT}}  
**Summary:** {{PASSED_COUNT}} Passed · {{WARNING_COUNT}} Warnings · {{CRITICAL_COUNT}} Critical · {{WORD_COUNT}} Words

---

## Executive Summary

- **Title Tag (`{{TITLE_LENGTH}}` chars):** {{TITLE_STATUS}}
- **Meta Description (`{{META_LENGTH}}` chars):** {{META_STATUS}}
- **Heading Hierarchy:** {{H1_COUNT}} `<h1>` · {{H2_COUNT}} `<h2>`
- **Image Alt Coverage:** {{ALT_COVERAGE}}
- **Canonical Tag:** {{CANONICAL_STATUS}}
- **Structured Data (JSON-LD):** {{SCHEMA_STATUS}}

---

## Detailed Check Results

| Check | Category | Status | Score | Observed Value | Recommended Action |
| :--- | :--- | :--- | :--- | :--- | :--- |
| Document Title Tag | Metadata | {{STATUS}} | {{SCORE}}/20 | {{OBSERVED}} | {{RECOMMENDATION}} |
| Meta Description | Metadata | {{STATUS}} | {{SCORE}}/20 | {{OBSERVED}} | {{RECOMMENDATION}} |
| Primary H1 Heading | Structure | {{STATUS}} | {{SCORE}}/12 | {{OBSERVED}} | {{RECOMMENDATION}} |
| H2 Section Hierarchy | Structure | {{STATUS}} | {{SCORE}}/8 | {{OBSERVED}} | {{RECOMMENDATION}} |
| Image Alt Attributes | Accessibility | {{STATUS}} | {{SCORE}}/15 | {{OBSERVED}} | {{RECOMMENDATION}} |
| Canonical Link Tag | Crawlability | {{STATUS}} | {{SCORE}}/15 | {{OBSERVED}} | {{RECOMMENDATION}} |
| Language & Viewport | Technical | {{STATUS}} | {{SCORE}}/5 | {{OBSERVED}} | {{RECOMMENDATION}} |
| Open Graph & JSON-LD | Rich Results | {{STATUS}} | {{SCORE}}/5 | {{OBSERVED}} | {{RECOMMENDATION}} |

---

## Prioritized Implementation Fixes

### High Priority
```html
<!-- Insert inside <head> -->
{{HIGH_PRIORITY_HTML_SNIPPETS}}
```

### Structured Data Addition (JSON-LD)
```html
<script type="application/ld+json">
{{GENERATED_JSON_LD}}
</script>
```
