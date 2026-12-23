import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import { test } from "node:test";

import {
  API_BASE_URL,
  EVIDENCE_SECTION_ID,
  EVIDENCE_TEXT,
  TOOL_AVAILABILITY,
  TOOL_CATALOG,
  TOOL_GROUP_ORDER,
  buildAvailabilityNotice,
  buildEvidenceBadge,
  buildEvidenceChipHtml,
  buildEvidenceExplainerHtml,
  buildEvidenceSummaryHtml,
  buildToolTabsHtml,
  schemaEntryForTool,
  buildFriendlyFieldHelp,
  buildCrossLinkHtml,
  buildCrossLinkItems,
  buildDirectMailto,
  buildFilteredToolGroups,
  buildPayloadFromFormValues,
  friendlyFieldValue,
  buildResultContactSummaryHtml,
  buildResultDisplayState,
  buildReportFilename,
  buildReportHtml,
  buildReportModel,
  buildResultDownloadText,
  buildResultFilename,
  buildResultSummaryItems,
  buildToolContextModel,
  buildToolOverviewHtml,
  buildVisualizationHtml,
  formatSchemaDefault,
  formatJson,
  hasEnShearNames,
  ltbSectionShape,
  resolveInitialToolId,
  shearNamesRefusalText,
} from "../app.js";

const STRUCTURAL_APP_CSS_MARKER =
  "/* Structural tools app: scoped additions after the copied www.easuys.be base CSS. */";
const COPIED_BASE_CSS_SHA256 =
  "b7111cfd5d06fbd622f13208e6e80ebbae1d9ab7fabf52aaddb78bc55fcb2d1c";

function extractBlock(source, startMarker, endMarker) {
  const start = source.indexOf(startMarker);
  const end = source.indexOf(endMarker, start);
  assert.notEqual(start, -1, `missing start marker: ${startMarker}`);
  assert.notEqual(end, -1, `missing end marker: ${endMarker}`);
  return source.slice(start + startMarker.length, end);
}

function extractObjectKeys(block) {
  return [...block.matchAll(/^\s{2}([a-z0-9_]+): \{/gm)].map((match) => match[1]);
}

function extractArrayKeys(block) {
  return [...block.matchAll(/^\s{2}([a-z0-9_]+): \[/gm)].map((match) => match[1]);
}

test("frontend is configured for structural subdomain and private API", async () => {
  const cname = await readFile(new URL("../CNAME", import.meta.url), "utf8");
  const html = await readFile(new URL("../index.html", import.meta.url), "utf8");
  const css = await readFile(new URL("../styles.css", import.meta.url), "utf8");
  const favicon = await readFile(new URL("../favicon.ico", import.meta.url));
  const logo = await readFile(new URL("../images/logo.jpg", import.meta.url));
  const readme = await readFile(new URL("../README.md", import.meta.url), "utf8");
  const spacingImage = await readFile(new URL("../images/calculators/ec5-spacing-requirements.png", import.meta.url));
  const groupBoltsImage = await readFile(new URL("../images/calculators/ec5-group-effect-bolts.png", import.meta.url));
  const groupConnectorsImage = await readFile(new URL("../images/calculators/ec5-group-effect-connectors.png", import.meta.url));
  const packageJson = JSON.parse(await readFile(new URL("../package.json", import.meta.url), "utf8"));
  const tsconfig = JSON.parse(await readFile(new URL("../tsconfig.json", import.meta.url), "utf8"));

  assert.equal(cname.trim(), "structural.easuys.com");
  assert.match(html, /EA Suys Structural Tools/);
  assert.match(html, /class="site-header"/);
  assert.match(html, /class="brand"/);
  assert.match(html, /class="brand-name visually-hidden"/);
  assert.match(html, /class="brand-tagline"/);
  assert.match(html, /class="hero"/);
  assert.match(html, /class="hero-meta"/);
  assert.match(html, /class="contact-card"/);
  assert.doesNotMatch(html, /https:\/\/retaining\.easuys\.com\//);
  assert.match(html, /data-cross-links/);
  assert.match(html, /https:\/\/www\.easuys\.be\/easuys-retaining-tools-web\//);
  assert.match(html, /data-cross-link="contact"/);
  assert.doesNotMatch(html, /engineering validation pending/);
  assert.match(html, /class="section" id="calculators"/);
  assert.match(html, /EA Suys bv — Kapelle-op-den-Bos, BE/);
  assert.match(html, /<img class="logo" src="images\/logo\.jpg" alt="EA Suys logo">/);
  assert.match(html, /<link rel="icon" href="favicon\.ico" sizes="any">/);
  assert.match(html, /<a href="#en" data-lang="en" aria-current="page">EN<\/a>/);
  assert.match(html, /data-friendly-form/);
  assert.match(html, /data-result-summary/);
  assert.match(html, /data-report/);
  assert.match(html, /data-tool-overview/);
  assert.match(html, /data-tool-search/);
  assert.match(html, /data-tool-context/);
  assert.match(html, /data-result-visual/);
  assert.match(html, /data-result-contact/);
  assert.match(html, /data-result-placeholder/);
  assert.match(html, /data-result-output hidden/);
  assert.match(html, /data-print disabled/);
  assert.match(readme, /plain e-mail link/);
  assert.doesNotMatch(readme, /TURNSTILE/);
  assert.match(html, /downloadable JSON or HTML output/);
  assert.match(html, /data-download/);
  assert.match(html, /data-download-html/);
  assert.match(html, /data-print/);
  assert.match(css, /\.page\s*{\s*max-width: 1140px;/);
  assert.match(css, /\.page\s*{\s*max-width: 1440px;\s*}/);
  assert.match(css, /\.lang-switch a\s*{/);
  assert.match(css, /\.tool-shell button\s*{/);
  assert.match(css, /\.tool-nav-search\s*{/);
  assert.match(css, /\.tool-context\s*{/);
  assert.match(css, /\.tool-asset-gallery\s*{/);
  assert.match(css, /\.friendly-fields\s*{/);
  assert.match(css, /\.friendly-field-help\s*{/);
  assert.match(css, /\.friendly-field-checkbox\s*{/);
  assert.match(css, /\.result-summary dl\s*{/);
  assert.match(css, /\.report-view\s*{/);
  assert.match(css, /\.result-visual\s*{/);
  assert.match(css, /\.result-contact\s*{/);
  assert.match(css, /\.result-actions\s*{/);
  assert.match(css, /\.tool-overview-items\s*{/);
  assert.match(css, /min\(100%, 200px\)/);
  const copiedBaseCss = css.split(STRUCTURAL_APP_CSS_MARKER)[0].trim();
  assert.equal(
    createHash("sha256").update(copiedBaseCss).digest("hex"),
    COPIED_BASE_CSS_SHA256
  );
  assert.ok(favicon.byteLength > 0);
  assert.ok(logo.byteLength > 0);
  assert.ok(spacingImage.byteLength > 0);
  assert.ok(groupBoltsImage.byteLength > 0);
  assert.ok(groupConnectorsImage.byteLength > 0);
  assert.equal(
    API_BASE_URL,
    "https://easuys-structural-tools-api.yellow-violet-f185.workers.dev"
  );
  assert.equal(packageJson.scripts.build, "tsc");
  assert.match(packageJson.scripts.test, /npm run build/);
  assert.match(packageJson.devDependencies.typescript, /^\^7\./);
  assert.deepEqual(tsconfig.include, ["app.ts"]);
});

test("pull-request CI is read-only and cannot deploy", async () => {
  const workflow = await readFile(
    new URL("../.github/workflows/pr-ci.yml", import.meta.url),
    "utf8"
  );

  assert.match(workflow, /^on:\n  pull_request:\s*$/m);
  assert.match(workflow, /^permissions:\n  contents: read$/m);
  assert.match(workflow, /cancel-in-progress: true/);
  assert.match(workflow, /runs-on: ubuntu-24\.04/);
  assert.match(workflow, /timeout-minutes: 10/);
  assert.match(
    workflow,
    /actions\/checkout@11bd71901bbe5b1630ceea73d27597364c9af683/
  );
  assert.match(
    workflow,
    /actions\/setup-node@49933ea5288caeca8642d1e84afbd3f7d6820020/
  );
  assert.match(workflow, /node-version: 22/);
  assert.match(workflow, /npm ci --ignore-scripts --no-audit --no-fund/);
  assert.match(workflow, /npm test/);
  assert.doesNotMatch(workflow, /^  (push|workflow_dispatch|schedule):/m);
  assert.doesNotMatch(workflow, /\b(secrets|deploy|pages: write|id-token: write)\b/i);
});

test("frontend catalog has all first-wave tools and contains no formulas", async () => {
  assert.deepEqual(Object.keys(TOOL_CATALOG).sort(), [
    "beam_composite_shear_stress",
    "beam_continuous_strip",
    "beam_simple_diagrams",
    "beam_spring_calibration",
    "beam_support_fixity_bracketing",
    "composite_embedded_profile_bearing",
    "ec1_roof_loads",
    "ec2_rectangular_section_capacity",
    "ec3_bolt_group_torsion",
    "ec3_bolted_lap_joint",
    "ec3_bolted_moment_connection",
    "ec3_channel_beam_torsion",
    "ec3_double_sided_web_connection",
    "ec3_fillet_weld",
    "ec3_lateral_torsional_buckling",
    "ec3_plate_tension",
    "ec3_profile_optimizer",
    "ec3_splice_moment_connection",
    "ec3_steel_section_check",
    "ec5_axial_screw",
    "ec5_joist_spacing_optimizer",
    "ec5_osb_composite_vibration",
    "ec5_stabilizing_force",
    "ec5_steel_timber_double_shear_connection",
    "ec5_steel_timber_five_member_connection",
    "ec5_steel_timber_screw_connection",
    "ec5_timber_beam_check",
    "ec5_timber_beam_fire_check",
    "ec5_timber_contact_moment_joint",
    "ec5_timber_floor_vibration",
    "ec5_timber_member_uls_6_component",
    "ec5_timber_timber_double_shear_connection",
    "ec5_timber_timber_single_shear_connection",
    "ec5_toothed_plate_connection",
    "ec6_beam_bearing",
    "ec6_inplane_shear_wall",
    "ec6_lateral_wall_resistance",
    "ec6_masonry_contact_pressure",
    "ec6_masonry_horizontal_capacity",
    "ec6_masonry_strength",
    "masonry_arch_thrust_line",
  ]);

  const appJs = await readFile(new URL("../app.js", import.meta.url), "utf8");
  const appTs = await readFile(new URL("../app.ts", import.meta.url), "utf8");
  assert.match(appTs, /as HTMLTextAreaElement/);
  // The result panel has a plain e-mail link: no enquiry form, no verification widget, nothing posted.
  assert.match(appTs, /data-contact-fallback/);
  for (const app of [appJs, appTs]) {
    assert.doesNotMatch(app, /turnstile/i);
    assert.doesNotMatch(app, /lead\/study-request/);
    assert.doesNotMatch(app, /data-contact-form/);
  }
  for (const app of [appJs, appTs]) {
    assert.doesNotMatch(app, /function calculate/i);
    assert.doesNotMatch(app, /fk = K/i);
  }
});

test("tool groups and search build a grouped calculator library view", () => {
  assert.deepEqual(TOOL_GROUP_ORDER, ["beam", "ec1", "ec2", "ec3", "ec5", "ec6", "composite"]);

  const filtered = buildFilteredToolGroups("bolt", "en");
  assert.ok(filtered.length >= 1);
  assert.ok(filtered.some((group) => group.groupId === "ec3"));
  assert.ok(filtered.flatMap((group) => group.items).some((item) => item.toolId === "ec3_bolt_group_torsion"));
});

test("cross-link bar has localized destinations and labels", () => {
  assert.deepEqual(buildCrossLinkItems("nl"), [
    { id: "company", label: "EA Suys bv", href: "https://www.easuys.be/" },
    { id: "retaining", label: "Werkruimte keermuren (technische preview)", href: "https://www.easuys.be/easuys-retaining-tools-web/" },
    { id: "contact", label: "Contact", href: "mailto:info@easuys.be" },
  ]);
  assert.deepEqual(buildCrossLinkItems("en").map((item) => item.href), [
    "https://www.easuys.be/index-en.html",
    "https://www.easuys.be/easuys-retaining-tools-web/",
    "mailto:info@easuys.be",
  ]);
  assert.deepEqual(buildCrossLinkItems("fr").map((item) => item.href), [
    "https://www.easuys.be/index-fr.html",
    "https://www.easuys.be/easuys-retaining-tools-web/",
    "mailto:info@easuys.be",
  ]);
  assert.match(buildCrossLinkHtml("fr"), /Espace de travail murs de soutènement/);
});

test("schema defaults render primitives, objects and arrays without object coercion", () => {
  assert.equal(formatSchemaDefault({ d_mm: 8, spacing_mm: 50.25, unused: null }), "d_mm = 8, spacing_mm = 50.25");
  assert.equal(formatSchemaDefault([1.25, false, { count: 0 }]), "1.25, false, count = 0");
  assert.equal(formatSchemaDefault({}), "");
  assert.equal(formatSchemaDefault([]), "");

  const help = buildFriendlyFieldHelp(
    "test_tool",
    { endpoint: "/calculate/test" },
    { name: "screw_defaults" },
    "fr",
    { schemas: { "/calculate/test": { fields: { screw_defaults: { default: { d_mm: 8, spacing_mm: 50.25 } } } } } }
  );
  assert.equal(help, "Défaut: d_mm = 8, spacing_mm = 50.25");
});

test("result panel starts with a localized placeholder and reveals result content only after a result", async () => {
  assert.deepEqual(buildResultDisplayState(null, "nl"), {
    hasResult: false,
    placeholder: "Voer de berekening uit om het resultaat te zien.",
    output: "",
  });
  assert.deepEqual(buildResultDisplayState(undefined, "fr"), {
    hasResult: false,
    placeholder: "Lancez le calcul pour afficher le résultat.",
    output: "",
  });
  assert.equal(buildResultDisplayState({ error: "calculation failed" }, "en").hasResult, false);
  const result = { calculator_id: "ec5_timber_floor_vibration", result: { f1_hz: 12.5 } };
  assert.deepEqual(buildResultDisplayState(result, "en"), {
    hasResult: true,
    placeholder: "Run the calculation to see the result record.",
    output: formatJson(result),
  });
  assert.equal(buildResultContactSummaryHtml(null, "en"), "");
  assert.match(buildResultContactSummaryHtml(result, "en"), /Result summary/);
  const html = await readFile(new URL("../index.html", import.meta.url), "utf8");
  assert.match(html, /data-result-summary hidden/);
  assert.match(html, /data-result-output hidden/);
  assert.match(html, /data-download disabled/);
  assert.match(html, /data-download-html disabled/);
  assert.match(html, /data-print disabled/);
  assert.ok(html.indexOf("data-result-placeholder") < html.indexOf("data-download"));
});

test("fresh visits use the first navigation calculator unless a URL or saved choice overrides it", () => {
  const firstNavigationTool = buildFilteredToolGroups("", "en")[0].items[0].toolId;
  assert.equal(firstNavigationTool, "beam_simple_diagrams");
  assert.equal(resolveInitialToolId("", "", ""), firstNavigationTool);
  assert.equal(resolveInitialToolId("", "", "ec5_timber_contact_moment_joint"), "ec5_timber_contact_moment_joint");
  assert.equal(resolveInitialToolId("", "#tool=ec1_roof_loads", "ec5_timber_contact_moment_joint"), "ec1_roof_loads");
  assert.equal(resolveInitialToolId("ec6_masonry_strength", "#tool=ec1_roof_loads", "ec5_timber_contact_moment_joint"), "ec6_masonry_strength");
  assert.equal(resolveInitialToolId("", "#/calculate/ec3/bolt-group-torsion", ""), "ec3_bolt_group_torsion");
});

test("category overview renders a selectable chip for every calculator", async () => {
  const expectedIds = buildFilteredToolGroups("", "en").flatMap((group) => group.items.map((item) => item.toolId));
  const html = buildToolOverviewHtml("", "en", "ec3_bolt_group_torsion");
  const renderedIds = [...html.matchAll(/data-tool-id="([^"]+)"/g)].map((match) => match[1]);
  assert.deepEqual(renderedIds, expectedIds);
  assert.equal(
    renderedIds.filter((toolId) => toolId.startsWith("ec3_")).length,
    expectedIds.filter((toolId) => toolId.startsWith("ec3_")).length
  );
  assert.match(html, /data-tool-id="ec3_bolt_group_torsion" aria-current="true"/);
  const appTs = await readFile(new URL("../app.ts", import.meta.url), "utf8");
  assert.match(appTs, /workspace\.scrollIntoView\?\./);
});

test("the result panel offers a plain e-mail link and posts no enquiry", async () => {
  const appTs = await readFile(new URL("../app.ts", import.meta.url), "utf8");
  const html = await readFile(new URL("../index.html", import.meta.url), "utf8");
  // The link is built from the tool and the result summary. No form field, no submit handler, no fetch for it.
  assert.match(appTs, /mailto:info@easuys\.be\?subject/);
  assert.match(appTs, /buildDirectMailto\(state\.toolId, state\.lang, NO_CONTACT_DETAILS, response\)/);
  assert.doesNotMatch(appTs, /handleContactSubmit|data-contact-email|data-contact-message|data-contact-consent/);
  assert.doesNotMatch(appTs, /localStorage\.setItem\([^)]*contact/i);
  assert.match(html, /href="mailto:info@easuys\.be" data-cross-link="contact"/);
  const mailto = decodeURIComponent(buildDirectMailto(
    "ec1_roof_loads",
    "en",
    { projectName: "", email: "", message: "", consent: false },
    null,
  ));
  assert.match(mailto, /^mailto:info@easuys\.be\?subject=EA Suys Structural Tools - /);
  assert.match(mailto, /Result summary:/);
});

test("tool context exposes route and bounded-scope guidance", () => {
  const context = buildToolContextModel("ec2_rectangular_section_capacity", "en");
  assert.equal(context.groupLabel, "EC2 concrete");
  assert.equal(context.route, "/calculate/ec2/rectangular-section-capacity");
  assert.match(context.summary, /Rectangular concrete section/);
  assert.match(context.limitations, /No full reinforced-concrete detailing/);
});

test("tool context exposes curated engineering image assets where available", () => {
  const context = buildToolContextModel("ec5_axial_screw", "en");
  assert.equal(context.assets.length, 1);
  assert.equal(context.assets[0].src, "images/calculators/ec5-spacing-requirements.png");
  assert.match(context.assets[0].caption, /minimum spacing/);
});

test("friendly field help can be derived from schema metadata and tool overrides", () => {
  const schemaMetadata = {
    schemas: {
      "/calculate/ec1/roof-loads": {
        fields: {
          roof_angle_degrees: {
            description: "Roof pitch angle used for the pitched-roof snow shape coefficient.",
            required: true,
            default: null,
          },
        },
      },
    },
  };

  const roofField = TOOL_CATALOG.ec1_roof_loads.form.fields.find((field) => field.name === "roof_angle_degrees");
  const roofHelp = buildFriendlyFieldHelp("ec1_roof_loads", TOOL_CATALOG.ec1_roof_loads, roofField, "en", schemaMetadata);
  assert.match(roofHelp, /Roof pitch angle/);
  assert.match(roofHelp, /Required/);

  const lapField = TOOL_CATALOG.ec3_bolted_lap_joint.form.fields.find((field) => field.name === "e1_mm");
  const lapHelp = buildFriendlyFieldHelp("ec3_bolted_lap_joint", TOOL_CATALOG.ec3_bolted_lap_joint, lapField, "en", { schemas: {} });
  assert.match(lapHelp, /Loaded end distance/);
});

test("contact mailto includes project, tool, message and result summary", () => {
  const mailto = decodeURIComponent(buildDirectMailto(
    "ec5_timber_floor_vibration",
    "en",
    {
      projectName: "Warehouse floor",
      email: "engineer@example.com",
      message: "Please review the vibration result.",
      consent: true,
    },
    {
      calculator_id: "ec5_timber_floor_vibration",
      result: {
        overall_status: "PASS",
        w_point_load_mm: 1.241,
        f1_hz: 12.983,
      },
    }
  ));

  assert.match(mailto, /Warehouse floor/);
  assert.match(mailto, /EC5 timber floor vibration/);
  assert.match(mailto, /Please review the vibration result/);
  assert.match(mailto, /Point-load deflection/);
});

test("beam and EC2 visualization helpers render SVG output from returned API fields", () => {
  const beamHtml = buildVisualizationHtml({
    calculator_id: "beam_simple_diagrams",
    input: {
      span_m: 5,
      uniform_loads: [{ label: "floor", permanent_kn_per_m: 2.5, variable_kn_per_m: 3 }],
      point_loads: [{ label: "machine", permanent_kn: 0, variable_kn: 25, position_m: 2.5 }],
    },
    result: {
      span_m: 5,
      cases: {
        uls: {
          diagrams: {
            x_m: [0, 2.5, 5],
            shear_kn: [20, 0, -20],
            moment_knm: [0, 15, 0],
          },
        },
      },
    },
  }, "en");
  const ec2Html = buildVisualizationHtml({
    calculator_id: "ec2_rectangular_section_capacity",
    input: { b_mm: 400, h_mm: 400 },
    result: {
      section_width_mm: 400,
      section_height_mm: 400,
      reinforcement_layers: [
        { n_bars: 4, depth_mm: 45, phi_mm: 20 },
        { n_bars: 4, depth_mm: 355, phi_mm: 20 },
      ],
      applied_moment_knm: 180,
      uls_capacity_knm: 394.46,
      sls_characteristic_capacity_knm: 205.93,
      sls_frequent_capacity_knm: 208.1,
      ultimate_utilization: 0.456,
      sls_characteristic_utilization: 0.874,
      sls_frequent_utilization: 0.865,
      strain_profiles: {
        ultimate: {
          points: [
            { height_mm_from_top: 0, epsilon_permille: -2.5 },
            { height_mm_from_top: 400, epsilon_permille: 3.5 },
          ],
        },
        sls_characteristic: {
          points: [
            { height_mm_from_top: 0, epsilon_permille: -1.1 },
            { height_mm_from_top: 400, epsilon_permille: 1.3 },
          ],
        },
        sls_frequent: null,
      },
    },
  }, "en");

  assert.match(beamHtml, /svg/);
  assert.match(beamHtml, /MEd/);
  assert.match(ec2Html, /circle/);
  assert.match(ec2Html, /ULS/);
  assert.match(ec2Html, /Strain profile ε/);
  assert.match(ec2Html, /SLS char\./);
  assert.doesNotMatch(ec2Html, /stroke="#c36a2d"/);
  assert.match(ec2Html, /stroke-dasharray="4 4"/);
});

test("expanded EC3, EC5, and EC6 visualization helpers render output from returned API fields", () => {
  const ec3Html = buildVisualizationHtml({
    calculator_id: "ec3_bolted_lap_joint",
    input: { plate_width_mm: 140, num_cols: 2, num_rows: 2, force_uls_kn: 150 },
    result: {
      utilization_ratio: 0.508,
      governing_resistance_kn: 295.36,
      governing_mode: "net section",
    },
  }, "en");
  const ec5Html = buildVisualizationHtml({
    calculator_id: "ec5_timber_contact_moment_joint",
    input: {
      interface: { width_mm: 160, height_mm: 360 },
      screws: [{ y_mm: -120 }, { y_mm: -120 }, { y_mm: -60 }, { y_mm: -60 }],
    },
    result: {
      utilization_ratio: 0.638,
      compression_depth_mm: 120,
    },
  }, "en");
  const ec6Html = buildVisualizationHtml({
    calculator_id: "ec6_inplane_shear_wall",
    input: { length_mm: 1200, height_mm: 2600 },
    result: {
      compressed_length_lc_mm: 900,
      bending_utilization_ratio: 0.31,
      shear_utilization_ratio: 0.71,
    },
  }, "en");

  assert.match(ec3Html, /svg/);
  assert.match(ec3Html, /net section/);
  assert.match(ec5Html, /circle/);
  assert.match(ec5Html, /Compression/);
  assert.match(ec6Html, /Wall panel/);
  assert.match(ec6Html, /Bending/);
});

test("screenshot preview pages and captured PNGs exist", async () => {
  for (const path of [
    "../docs/screenshots/navigation-preview.html",
    "../docs/screenshots/result-preview.html",
    "../docs/screenshots/contact-preview.html",
    "../docs/screenshots/navigation-desktop.png",
    "../docs/screenshots/navigation-mobile.png",
    "../docs/screenshots/result-desktop.png",
    "../docs/screenshots/result-mobile.png",
    "../docs/screenshots/contact-desktop.png",
    "../docs/screenshots/contact-mobile.png",
  ]) {
    const file = await readFile(new URL(path, import.meta.url));
    assert.ok(file.byteLength > 0, `${path} should exist`);
  }
});

test("frontend does not expose internal utilities or finite-element parser workflows", async () => {
  const appJs = await readFile(new URL("../app.js", import.meta.url), "utf8");
  const appTs = await readFile(new URL("../app.ts", import.meta.url), "utf8");
  const payload = JSON.stringify({
    toolCatalogKeys: Object.keys(TOOL_CATALOG),
    appJs,
    appTs,
  });

  for (const pattern of [
    /codeaster_parser/i,
    /compile_latex\.py/i,
    /gemini_process\.py/i,
    /parse_eml\.py/i,
  ]) {
    assert.doesNotMatch(payload, pattern);
  }
});

test("EC1 roof loads form metadata builds the API payload", () => {
  const payload = buildPayloadFromFormValues("ec1_roof_loads", {
    roof_angle_degrees: "40",
    roof_surface_area_m2: "6.888",
    altitude_m: "0",
    obstacle: false,
    ground_snow_load_kn_m2: "0.5",
    ce_exposure: "1",
    ct_thermal: "1",
    maintenance_category_h_kn_m2: "0.4",
  });

  assert.deepEqual(payload, {
    roof_angle_degrees: 40,
    roof_surface_area_m2: 6.888,
    altitude_m: 0,
    obstacle: false,
    ground_snow_load_kn_m2: 0.5,
    ce_exposure: 1,
    ct_thermal: 1,
    maintenance_category_h_kn_m2: 0.4,
  });
});

test("EC2 rectangular section form metadata builds the API payload", () => {
  const payload = buildPayloadFromFormValues("ec2_rectangular_section_capacity", {
    fck_mpa: "35",
    gamma_c: "1.5",
    alpha_cc: "0.85",
    fyk_mpa: "500",
    gamma_s: "1.15",
    h_mm: "400",
    b_mm: "400",
    c1_mm: "40",
    n1: "4",
    phi1_mm: "25",
    c6_mm: "40",
    n6: "4",
    phi6_mm: "25",
    d5_mm: "0",
    n5: "0",
    phi5_mm: "0",
    d4_mm: "0",
    n4: "0",
    phi4_mm: "0",
    d3_mm: "0",
    n3: "0",
    phi3_mm: "0",
    d2_mm: "0",
    n2: "0",
    phi2_mm: "0",
    n_ed_kn: "-1200",
    alpha_car: "12",
    n_car_kn: "-1140",
    s_car_max: "0.6",
    alpha_freq: "15",
    n_freq_kn: "-1100",
    s_freq_max: "0.45",
    c_crack_mm: "40",
    k3: "3.4",
    kt: "0.4",
    wmax_mm: "0.3",
    applied_moment_knm: "210",
  });

  assert.deepEqual(payload, {
    fck_mpa: 35,
    gamma_c: 1.5,
    alpha_cc: 0.85,
    fyk_mpa: 500,
    gamma_s: 1.15,
    h_mm: 400,
    b_mm: 400,
    c1_mm: 40,
    n1: 4,
    phi1_mm: 25,
    c6_mm: 40,
    n6: 4,
    phi6_mm: 25,
    d5_mm: 0,
    n5: 0,
    phi5_mm: 0,
    d4_mm: 0,
    n4: 0,
    phi4_mm: 0,
    d3_mm: 0,
    n3: 0,
    phi3_mm: 0,
    d2_mm: 0,
    n2: 0,
    phi2_mm: 0,
    n_ed_kn: -1200,
    alpha_car: 12,
    n_car_kn: -1140,
    s_car_max: 0.6,
    alpha_freq: 15,
    n_freq_kn: -1100,
    s_freq_max: 0.45,
    c_crack_mm: 40,
    k3: 3.4,
    kt: 0.4,
    wmax_mm: 0.3,
    applied_moment_knm: 210,
  });
});

test("beam continuous strip form metadata builds the API payload", () => {
  const payload = buildPayloadFromFormValues("beam_continuous_strip", {
    "span_lengths_m.0": "4.64",
    "span_lengths_m.1": "2.18",
    "span_lengths_m.2": "4.64",
    e_modulus_gpa: "33",
    inertia_m4: "0.00028125",
    uniform_load_kn_per_m: "-4.48",
    sample_points: "301",
  });

  assert.deepEqual(payload, {
    span_lengths_m: [4.64, 2.18, 4.64],
    e_modulus_gpa: 33,
    inertia_m4: 0.00028125,
    uniform_load_kn_per_m: -4.48,
    sample_points: 301,
  });
});

test("beam support-fixity bracketing form metadata builds the API payload", () => {
  const payload = buildPayloadFromFormValues("beam_support_fixity_bracketing", {
    length_m: "3.2",
    e_modulus_gpa: "11",
    inertia_m4: "0.000072",
    "distributed_loads.0.start_kn_per_m": "8",
    "distributed_loads.0.end_kn_per_m": "8",
    "distributed_loads.0.start_m": "0",
    "distributed_loads.0.end_m": "1.2",
    "distributed_loads.1.start_kn_per_m": "12",
    "distributed_loads.1.end_kn_per_m": "18",
    "distributed_loads.1.start_m": "1.2",
    "distributed_loads.1.end_m": "3.2",
    "point_loads.0.magnitude_kn": "6",
    "point_loads.0.position_m": "1.2",
    "point_loads.1.magnitude_kn": "3.5",
    "point_loads.1.position_m": "2.7",
    sample_points: "121",
  });

  assert.deepEqual(payload, {
    length_m: 3.2,
    e_modulus_gpa: 11,
    inertia_m4: 0.000072,
    distributed_loads: [
      { label: "zone_1", start_kn_per_m: 8, end_kn_per_m: 8, start_m: 0, end_m: 1.2 },
      { label: "zone_2", start_kn_per_m: 12, end_kn_per_m: 18, start_m: 1.2, end_m: 3.2 },
    ],
    point_loads: [
      { label: "machine", magnitude_kn: 6, position_m: 1.2 },
      { label: "partition", magnitude_kn: 3.5, position_m: 2.7 },
    ],
    sample_points: 121,
  });
});

test("beam spring calibration form metadata builds the API payload", () => {
  const payload = buildPayloadFromFormValues("beam_spring_calibration", {
    span_m: "11.742",
    spring_position_m: "5.871",
    e_modulus_gpa: "210",
    area_m2: "0.003912",
    inertia_m4: "0.00003892",
    uniform_load_kn_per_m: "28.77502545",
    target_moment_knm: "119.05",
    tolerance_knm: "0.1",
    sample_points: "401",
  });

  assert.deepEqual(payload, {
    span_m: 11.742,
    spring_position_m: 5.871,
    e_modulus_gpa: 210,
    area_m2: 0.003912,
    inertia_m4: 0.00003892,
    uniform_load_kn_per_m: 28.77502545,
    target_moment_knm: 119.05,
    tolerance_knm: 0.1,
    sample_points: 401,
  });
});

test("composite shear stress form metadata builds component array payload", () => {
  const payload = buildPayloadFromFormValues("beam_composite_shear_stress", {
    "components.0.name": "Staal Plaat Onder",
    "components.0.e_modulus_mpa": "210000",
    "components.0.width_mm": "150",
    "components.0.height_mm": "8",
    "components.0.y_bottom_mm": "0",
    "components.1.name": "Beton",
    "components.1.e_modulus_mpa": "30000",
    "components.1.width_mm": "300",
    "components.1.height_mm": "400",
    "components.1.y_bottom_mm": "8",
    "components.2.name": "Staal Plaat Boven",
    "components.2.e_modulus_mpa": "210000",
    "components.2.width_mm": "150",
    "components.2.height_mm": "8",
    "components.2.y_bottom_mm": "408",
    shear_force_n: "100000",
    y_target_mm: "208",
    distribution_points: "21",
  });

  assert.deepEqual(payload, {
    components: [
      { name: "Staal Plaat Onder", e_modulus_mpa: 210000, width_mm: 150, height_mm: 8, y_bottom_mm: 0 },
      { name: "Beton", e_modulus_mpa: 30000, width_mm: 300, height_mm: 400, y_bottom_mm: 8 },
      { name: "Staal Plaat Boven", e_modulus_mpa: 210000, width_mm: 150, height_mm: 8, y_bottom_mm: 408 },
    ],
    shear_force_n: 100000,
    y_target_mm: 208,
    distribution_points: 21,
  });
});

test("simple beam diagrams form metadata builds load array payload", () => {
  const payload = buildPayloadFromFormValues("beam_simple_diagrams", {
    span_m: "5",
    "uniform_loads.0.label": "floor_load",
    "uniform_loads.0.permanent_kn_per_m": "2.5",
    "uniform_loads.0.variable_kn_per_m": "3",
    "point_loads.0.label": "midspan_point",
    "point_loads.0.permanent_kn": "0",
    "point_loads.0.variable_kn": "25",
    "point_loads.0.position_m": "2.5",
    sample_points: "21",
  });

  assert.deepEqual(payload, {
    span_m: 5,
    uniform_loads: [
      { label: "floor_load", permanent_kn_per_m: 2.5, variable_kn_per_m: 3 },
    ],
    point_loads: [
      { label: "midspan_point", permanent_kn: 0, variable_kn: 25, position_m: 2.5 },
    ],
    sample_points: 21,
  });
});

test("embedded profile bearing form metadata builds the API payload", () => {
  const payload = buildPayloadFromFormValues("composite_embedded_profile_bearing", {
    embedment_height_m: "0.4",
    profile_width_m: "0.2",
    v_ed_kn: "3",
    m_ed_knm: "15.2",
    fck_mpa: "30",
    gamma_c: "1.5",
    bar_diameter_mm: "12",
    bar_fyk_mpa: "500",
    gamma_s: "1.15",
    provided_bars: "2",
    sample_points: "41",
  });

  assert.deepEqual(payload, {
    embedment_height_m: 0.4,
    profile_width_m: 0.2,
    v_ed_kn: 3,
    m_ed_knm: 15.2,
    fck_mpa: 30,
    gamma_c: 1.5,
    bar_diameter_mm: 12,
    bar_fyk_mpa: 500,
    gamma_s: 1.15,
    provided_bars: 2,
    sample_points: 41,
  });
});

test("timber beam fire form metadata builds the API payload", () => {
  const payload = buildPayloadFromFormValues("ec5_timber_beam_fire_check", {
    span_m: "3.6",
    spacing_m: "0.6",
    b_mm: "75",
    h_mm: "225",
    wood_grade: "C24",
    q_permanent_kn_m2: "1",
    q_variable_kn_m2: "2",
    fire_duration_min: "30",
  });

  assert.deepEqual(payload, {
    span_m: 3.6,
    spacing_m: 0.6,
    b_mm: 75,
    h_mm: 225,
    wood_grade: "C24",
    q_permanent_kn_m2: 1,
    q_variable_kn_m2: 2,
    fire_duration_min: 30,
  });
});

test("report helpers build standalone HTML output", () => {
  const response = {
    calculator_id: "composite_embedded_profile_bearing",
    formula_version: "ea-suys-structural-formulas-2026-06-02.27",
    result: {
      check_passed: true,
      sigma_c_max_kpa: 3000,
      concrete_design_pressure_kpa: 20000,
      max_hanging_force_kn: 60.759494,
      required_bars: 2,
      warning_codes: ["PARTIAL_CONTACT_TENSION_SIDE"],
    },
    assumptions: ["Indicative calculation aid, not a design note."],
    source_refs: ["/home/user/scripts/CompositeTools/script_check_ingestort_profiel.py"],
    status: "ok",
  };

  assert.equal(
    buildReportFilename("composite_embedded_profile_bearing", new Date("2026-06-02T12:00:00.000Z")),
    "ea-suys-composite-embedded-profile-bearing-20260602T120000Z.html"
  );

  const html = buildReportHtml(response, "en", new Date("2026-06-02T12:00:00.000Z"));
  assert.match(html, /<!DOCTYPE html>/);
  assert.match(html, /Calculation record/);
  assert.match(html, /PARTIAL_CONTACT_TENSION_SIDE/);
  assert.match(html, /ea-suys-structural-formulas-2026-06-02.27/);
});

test("contact moment joint form metadata preserves fixed screw rows", () => {
  const payload = buildPayloadFromFormValues("ec5_timber_contact_moment_joint", {
    wood_grade: "C24",
    service_class: "1",
    load_duration: "Permanent",
    "interface.width_mm": "180",
    "actions.m_ed_kNm": "5.5",
    "screws.0.y_mm": "-130",
    "screws.7.y_mm": "130",
  });

  assert.equal(payload.wood_grade, "C24");
  assert.equal(payload.service_class, 1);
  assert.equal(payload.load_duration, "Permanent");
  assert.deepEqual(payload.interface, { width_mm: 180, height_mm: 360 });
  assert.deepEqual(payload.actions, { n_ed_kN: 0, m_ed_kNm: 5.5 });
  assert.deepEqual(payload.screws[0], { id: "S1", y_mm: -130 });
  assert.deepEqual(payload.screws[7], { id: "S8", y_mm: 130 });
  assert.equal(payload.screw_defaults.d, 8);
});

test("ec3 plate tension form metadata builds the API payload", () => {
  const payload = buildPayloadFromFormValues("ec3_plate_tension", {
    width_mm: "80",
    thickness_mm: "8",
    n_ed_kn: "160",
    steel_grade: "S355",
    hole_diameter_mm: "22",
    n_holes: "2",
  });

  assert.deepEqual(payload, {
    width_mm: 80,
    thickness_mm: 8,
    n_ed_kn: 160,
    steel_grade: "S355",
    hole_diameter_mm: 22,
    n_holes: 2,
  });
});

test("ec3 steel section check form metadata builds the API payload", () => {
  const payload = buildPayloadFromFormValues("ec3_steel_section_check", {
    profile_name: "IPE 240",
    steel_grade: "S355",
    profile_count: "1",
    "section.h_mm": "240",
    "section.b_mm": "120",
    "section.tw_mm": "6.2",
    "section.tf_mm": "9.8",
    "section.r_mm": "15",
    "section.area_mm2": "3910",
    "section.iy_mm4": "38920000",
    "section.iz_mm4": "2836000",
    "section.wy_el_mm3": "324300",
    "section.wz_el_mm3": "47300",
    "section.wy_pl_mm3": "366600",
    "section.wz_pl_mm3": "73900",
    "loads.n_ed_kn": "80",
    "loads.my_ed_knm": "80",
    "loads.mz_ed_knm": "8",
    "loads.vz_ed_kn": "100",
    "loads.vy_ed_kn": "50",
    "loads.m_sls_knm": "60",
    "loads.span_m": "5",
    gamma_m0: "1",
    deflection_limit_ratio: "250",
  });

  assert.deepEqual(payload, {
    profile_name: "IPE 240",
    steel_grade: "S355",
    profile_count: 1,
    section: {
      h_mm: 240,
      b_mm: 120,
      tw_mm: 6.2,
      tf_mm: 9.8,
      r_mm: 15,
      area_mm2: 3910,
      iy_mm4: 38920000,
      iz_mm4: 2836000,
      wy_el_mm3: 324300,
      wz_el_mm3: 47300,
      wy_pl_mm3: 366600,
      wz_pl_mm3: 73900,
    },
    loads: {
      n_ed_kn: 80,
      my_ed_knm: 80,
      mz_ed_knm: 8,
      vz_ed_kn: 100,
      vy_ed_kn: 50,
      shear_convention: "en1993",
      t_t_ed_knm: 0,
      t_w_ed_knm: 0,
      b_ed_knm2: 0,
      m_sls_knm: 60,
      span_m: 5,
    },
    gamma_m0: 1,
    deflection_limit_ratio: 250,
  });
});

test("ec3 channel beam torsion: form payload leaves empty optional loads out, summary and drawing", () => {
  const payload = buildPayloadFromFormValues("ec3_channel_beam_torsion", {
    profile_name: "UPN 200",
    load_case: "midspan_point",
    q_ed_kn_per_m: "",
    f_ed_kn: "15",
    load_line_mm: "4.25",
    q_sls_kn_per_m: "",
    f_sls_kn: "",
    lateral_restraint: "continuous",
  });
  assert.equal(payload.load_case, "midspan_point");
  assert.equal(payload.f_ed_kn, 15);
  assert.equal("q_ed_kn_per_m" in payload, false);
  assert.equal("q_sls_kn_per_m" in payload, false);
  assert.equal("f_sls_kn" in payload, false);
  assert.equal(payload.section.h_mm, 200);
  const sample = buildPayloadFromFormValues("ec3_channel_beam_torsion", {});
  assert.equal(sample.q_ed_kn_per_m, 10);
  assert.equal(sample.lateral_restraint, "continuous");
  const tool = TOOL_CATALOG.ec3_channel_beam_torsion;
  for (const name of ["profile_name", "load_line_mm", "lateral_restraint"]) {
    const field = tool.form.fields.find((item) => item.name === name);
    for (const lang of ["nl", "en", "fr"]) {
      const help = buildFriendlyFieldHelp("ec3_channel_beam_torsion", tool, field, lang, {});
      assert.ok(help.length > 20 && !help.includes(";"), `${name} ${lang}`);
    }
  }
  const response = {
    calculator_id: "ec3_channel_beam_torsion",
    input: { section: { h_mm: 200, b_mm: 75, tw_mm: 8.5, tf_mm: 11.5 } },
    result: {
      overall_status: "PASS", critical_check: "Elastic check with torsion at the support", utilization_percent: 70.1,
      max_utilization: 0.701, eccentricity_from_shear_centre_mm: 56.1, twist_uls: { twist_midspan_deg: 6.1 },
      warning_codes: ["TORSION_ELASTIC_CHECK"],
    },
  };
  const items = buildResultSummaryItems(response, "nl");
  assert.ok(items.some((item) => /Excentriciteit/.test(item.label) && /56/.test(item.value)), JSON.stringify(items));
  assert.match(buildVisualizationHtml(response, "en"), /Steel channel section/);
});

test("ec3 steel section check: EN 1993-1-1 shear names, section type and the guards of 22/12/2026", () => {
  const tool = TOOL_CATALOG.ec3_steel_section_check;
  // the sample keeps the vertical shear the larger one, under its EN name, and confirms the names
  assert.equal(tool.sample.loads.vz_ed_kn, 100);
  assert.equal(tool.sample.loads.vy_ed_kn, 50);
  assert.equal(tool.sample.loads.shear_convention, "en1993");
  assert.equal(TOOL_CATALOG.ec3_profile_optimizer.sample.loads.vz_ed_kn, 100);
  assert.equal(TOOL_CATALOG.ec3_profile_optimizer.sample.loads.shear_convention, "en1993");
  const names = tool.form.fields.map((field) => field.name);
  assert.ok(names.indexOf("loads.vz_ed_kn") < names.indexOf("loads.vy_ed_kn"));
  // section type: "auto" leaves the field out, a chosen type is sent
  const family = tool.form.fields.find((field) => field.name === "section_family");
  assert.deepEqual(family.options, ["auto", "I_H", "channel"]);
  assert.equal("section_family" in buildPayloadFromFormValues("ec3_steel_section_check", {}), false);
  assert.equal("section_family" in buildPayloadFromFormValues("ec3_steel_section_check", { section_family: "auto" }), false);
  assert.equal(buildPayloadFromFormValues("ec3_steel_section_check", { section_family: "channel" }).section_family, "channel");
  // help texts in every language, no semicolons
  for (const name of ["section_family", "loads.vz_ed_kn", "loads.vy_ed_kn"]) {
    const field = tool.form.fields.find((item) => item.name === name);
    for (const lang of ["nl", "en", "fr"]) {
      const help = buildFriendlyFieldHelp("ec3_steel_section_check", tool, field, lang, {});
      assert.ok(help.length > 20, `${name} ${lang}`);
      assert.ok(!help.includes(";"), `${name} ${lang}`);
    }
  }
  // an answer of an API with the old names is not shown, one with the new names is
  assert.equal(hasEnShearNames("ec3_steel_section_check", { result: { resistances: { v_y_rd_kn: 392 } } }), false);
  assert.equal(hasEnShearNames("ec3_steel_section_check", { result: { section_family: "I_H" } }), true);
  assert.equal(hasEnShearNames("ec3_profile_optimizer", { result: { evaluated_profiles: [{ profile_name: "IPE 240" }] } }), false);
  assert.equal(hasEnShearNames("ec3_profile_optimizer", { result: { evaluated_profiles: [{ section_family: "channel" }] } }), true);
  assert.equal(hasEnShearNames("ec3_fillet_weld", { result: {} }), true);
  // the refusal of an input saved before the change gets the page's own text in every language
  const error = "loads.shear_convention is required when vy_ed_kn or vz_ed_kn is not zero. Since 22/12/2026 ...";
  for (const lang of ["nl", "en", "fr"]) {
    const text = shearNamesRefusalText("ec3_steel_section_check", error, lang);
    assert.match(text, /22\/12\/2026/);
    assert.match(text, /Vz,Ed/);
    assert.ok(!text.includes(";"), lang);
  }
  assert.equal(shearNamesRefusalText("ec3_steel_section_check", "Unsupported steel_grade", "nl"), "");
  assert.equal(shearNamesRefusalText("ec3_fillet_weld", error, "nl"), "");
});

test("ec3 steel section check result shows V_z,Rd of the web and draws a channel", () => {
  const response = {
    calculator_id: "ec3_steel_section_check",
    input: { section: { h_mm: 200, b_mm: 75, tw_mm: 8.5, tf_mm: 11.5 } },
    result: {
      overall_status: "PASS", section_class: 1, critical_check: "Major-axis shear", utilization_percent: 85.5,
      section_family: "channel", max_utilization: 0.855,
      resistances: { m_y_rd_knm: 53.58, vz_rd_kn: 234.043, vy_rd_kn: 234.043 }, warning_codes: [],
    },
  };
  const items = buildResultSummaryItems(response, "nl");
  assert.ok(items.some((item) => item.label === "Vz,Rd" && /234/.test(item.value)), JSON.stringify(items));
  assert.ok(!items.some((item) => item.label === "Vy,Rd"));
  const html = buildVisualizationHtml(response, "en");
  assert.match(html, /Steel channel section/);
  assert.doesNotMatch(buildVisualizationHtml({ ...response, result: { ...response.result, section_family: "I_H" } }, "en"),
    /Steel channel section/);
});

test("ec3 profile optimizer form metadata builds candidate array payload", () => {
  const payload = buildPayloadFromFormValues("ec3_profile_optimizer", {
    steel_grade: "S355",
    profile_count: "1",
    member_length_m: "5",
    max_utilization: "0.98",
    "loads.my_ed_knm": "80",
    "candidates.0.profile_name": "IPE 220",
    "candidates.0.weight_kg_per_m": "26.2",
    "candidates.0.section.h_mm": "220",
    "candidates.0.section.wy_pl_mm3": "285400",
    "candidates.1.profile_name": "IPE 240",
    "candidates.1.weight_kg_per_m": "30.7",
    "candidates.1.section.h_mm": "240",
    "candidates.1.section.wy_pl_mm3": "366600",
  });

  assert.equal(payload.steel_grade, "S355");
  assert.equal(payload.profile_count, 1);
  assert.equal(payload.member_length_m, 5);
  assert.equal(payload.max_utilization, 0.98);
  assert.equal(payload.loads.my_ed_knm, 80);
  assert.equal(payload.candidates[0].profile_name, "IPE 220");
  assert.equal(payload.candidates[0].weight_kg_per_m, 26.2);
  assert.equal(payload.candidates[0].section.h_mm, 220);
  assert.equal(payload.candidates[0].section.wy_pl_mm3, 285400);
  assert.equal(payload.candidates[1].profile_name, "IPE 240");
  assert.equal(payload.candidates[1].weight_kg_per_m, 30.7);
  assert.equal(payload.candidates[1].section.h_mm, 240);
  assert.equal(payload.candidates[1].section.wy_pl_mm3, 366600);
});

test("ec3 lateral-torsional buckling form metadata builds the API payload", () => {
  const payload = buildPayloadFromFormValues("ec3_lateral_torsional_buckling", {
    profile_name: "IPE 240",
    steel_grade: "S355",
    "section.h_mm": "240",
    "section.b_mm": "120",
    "section.iz_mm4": "2836000",
    "section.wy_pl_mm3": "366600",
    "section.it_mm4": "130000",
    "section.iw_mm6": "37390000000",
    m_ed_knm: "40",
    unbraced_length_m: "3",
    loading_type: "uniform",
    load_position: "top_flange",
    destabilizing: "true",
  });

  assert.deepEqual(payload, {
    profile_name: "IPE 240",
    steel_grade: "S355",
    section: {
      h_mm: 240,
      b_mm: 120,
      iz_mm4: 2836000,
      wy_pl_mm3: 366600,
      it_mm4: 130000,
      iw_mm6: 37390000000,
    },
    m_ed_knm: 40,
    unbraced_length_m: 3,
    loading_type: "uniform",
    load_position: "top_flange",
    destabilizing: true,
  });
});

test("ec3 bolt group torsion form metadata builds the API payload", () => {
  const payload = buildPayloadFromFormValues("ec3_bolt_group_torsion", {
    plate_thickness_mm: "10",
    steel_grade: "S235",
    bolt_class: "8.8",
    bolt_diameter_mm: "20",
    shear_in_threads: "true",
    hole_type: "normal",
    num_rows: "2",
    num_cols: "2",
    pitch_z_mm: "100",
    pitch_x_mm: "100",
    edge_top_mm: "50",
    edge_bottom_mm: "50",
    edge_left_mm: "50",
    edge_right_mm: "50",
    shear_force_z_kn: "100",
    shear_force_x_kn: "0",
    torsion_moment_knm: "10",
    gamma_m2: "1.25",
  });

  assert.deepEqual(payload, {
    plate_thickness_mm: 10,
    steel_grade: "S235",
    bolt_class: "8.8",
    bolt_diameter_mm: 20,
    shear_in_threads: true,
    hole_type: "normal",
    num_rows: 2,
    num_cols: 2,
    pitch_z_mm: 100,
    pitch_x_mm: 100,
    edge_top_mm: 50,
    edge_bottom_mm: 50,
    edge_left_mm: 50,
    edge_right_mm: 50,
    shear_force_z_kn: 100,
    shear_force_x_kn: 0,
    torsion_moment_knm: 10,
    gamma_m2: 1.25,
  });
});

test("ec3 splice moment connection form metadata builds the API payload", () => {
  const payload = buildPayloadFromFormValues("ec3_splice_moment_connection", {
    "beam.steel_grade": "S355",
    "end_plate.steel_grade": "S355",
    "beam.height_mm": "400",
    "beam.width_mm": "180",
    "beam.web_thickness_mm": "8.6",
    "beam.flange_thickness_mm": "13.5",
    "beam.root_radius_mm": "21",
    "end_plate.thickness_mm": "20",
    "end_plate.width_mm": "200",
    "end_plate.height_mm": "450",
    "welds.flange_throat_mm": "8",
    "welds.web_throat_mm": "5",
    "bolts.diameter_mm": "20",
    "bolts.bolt_class": "8.8",
    "bolts.horizontal_spacing_mm": "100",
    "bolts.edge_distance_horizontal_mm": "50",
    "bolts.rows.0.vertical_position_mm": "60",
    "bolts.rows.1.vertical_position_mm": "140",
    "bolts.rows.2.vertical_position_mm": "310",
    "bolts.rows.3.vertical_position_mm": "390",
    "loads.moment_knm": "150",
    "loads.shear_kn": "100",
  });

  assert.equal(payload.beam.profile, "IPE400");
  assert.equal(payload.beam.height_mm, 400);
  assert.equal(payload.end_plate.height_mm, 450);
  assert.equal(payload.welds.web_throat_mm, 5);
  assert.equal(payload.bolts.diameter_mm, 20);
  assert.deepEqual(payload.bolts.rows, [
    { row_id: 1, vertical_position_mm: 60, number_of_bolts: 2 },
    { row_id: 2, vertical_position_mm: 140, number_of_bolts: 2 },
    { row_id: 3, vertical_position_mm: 310, number_of_bolts: 2 },
    { row_id: 4, vertical_position_mm: 390, number_of_bolts: 2 },
  ]);
  assert.deepEqual(payload.loads, { moment_knm: 150, shear_kn: 100, axial_kn: 0 });
  assert.equal(payload.gamma_m2, 1.25);
});

test("ec3 double-sided web connection form metadata builds the API payload", () => {
  const payload = buildPayloadFromFormValues("ec3_double_sided_web_connection", {
    "primary.steel_grade": "S355",
    "secondary.steel_grade": "S235",
    "end_plate.steel_grade": "S235",
    "primary.height_mm": "240",
    "primary.width_mm": "120",
    "primary.web_thickness_mm": "6.2",
    "primary.flange_thickness_mm": "9.8",
    "primary.root_radius_mm": "15",
    "secondary.height_mm": "180",
    "secondary.width_mm": "70",
    "secondary.web_thickness_mm": "8",
    "secondary.flange_thickness_mm": "11",
    "secondary.root_radius_mm": "11",
    "end_plate.thickness_mm": "15",
    "end_plate.width_mm": "120",
    "end_plate.height_mm": "200",
    "welds.flange_throat_mm": "5",
    "welds.web_throat_mm": "4",
    "bolts.diameter_mm": "16",
    "bolts.bolt_class": "8.8",
    "bolts.horizontal_spacing_mm": "70",
    "bolts.edge_distance_horizontal_mm": "25",
    "bolts.rows.0.vertical_position_mm": "160",
    "bolts.rows.1.vertical_position_mm": "40",
    "loads.moment_knm": "15",
    "loads.shear_kn": "30",
    web_bearing_factor: "1",
  });

  assert.equal(payload.project_name, "Library Integration Test");
  assert.equal(payload.primary.profile, "IPE240");
  assert.equal(payload.primary.web_thickness_mm, 6.2);
  assert.equal(payload.secondary.profile, "UPN180");
  assert.equal(payload.secondary.flange_thickness_mm, 11);
  assert.equal(payload.end_plate.thickness_mm, 15);
  assert.equal(payload.welds.web_throat_mm, 4);
  assert.deepEqual(payload.bolts.rows, [
    { row_id: 1, vertical_position_mm: 160, number_of_bolts: 2 },
    { row_id: 2, vertical_position_mm: 40, number_of_bolts: 2 },
  ]);
  assert.deepEqual(payload.loads, { moment_knm: 15, shear_kn: 30, axial_kn: 0 });
  assert.equal(payload.web_bearing_factor, 1);
});

test("ec3 fillet weld form metadata builds the API payload", () => {
  const payload = buildPayloadFromFormValues("ec3_fillet_weld", {
    steel_grade: "S275",
    verification_method: "directional",
    throat_thickness_a_mm: "4",
    effective_length_leff_mm: "80",
    force_per_unit_length_fw_ed_n_per_mm: "850",
    sigma_perp_mpa: "300",
    tau_perp_mpa: "150",
    tau_parallel_mpa: "100",
    gamma_m2: "1.25",
  });

  assert.deepEqual(payload, {
    steel_grade: "S275",
    verification_method: "directional",
    throat_thickness_a_mm: 4,
    effective_length_leff_mm: 80,
    force_per_unit_length_fw_ed_n_per_mm: 850,
    sigma_perp_mpa: 300,
    tau_perp_mpa: 150,
    tau_parallel_mpa: 100,
    gamma_m2: 1.25,
  });
});

test("ec3 bolted lap joint form metadata builds the API payload", () => {
  const payload = buildPayloadFromFormValues("ec3_bolted_lap_joint", {
    plate_t1_mm: "10",
    plate_t2_mm: "8",
    plate_width_mm: "140",
    steel_grade: "S355",
    bolt_class: "8.8",
    bolt_diameter_mm: "16",
    shear_in_threads: "true",
    num_rows: "2",
    num_cols: "2",
    e1_mm: "40",
    e2_mm: "35",
    p1_mm: "60",
    p2_mm: "70",
    force_uls_kn: "150",
    force_sls_kn: "90",
    category: "B",
    friction_surface_class: "A",
    hole_type: "normal",
    primary_web_thickness_mm: "8",
    primary_web_fu_mpa: "490",
    web_bearing_factor: "1",
  });

  assert.deepEqual(payload, {
    plate_t1_mm: 10,
    plate_t2_mm: 8,
    plate_width_mm: 140,
    steel_grade: "S355",
    bolt_class: "8.8",
    bolt_diameter_mm: 16,
    shear_in_threads: true,
    num_rows: 2,
    num_cols: 2,
    e1_mm: 40,
    e2_mm: 35,
    p1_mm: 60,
    p2_mm: 70,
    force_uls_kn: 150,
    force_sls_kn: 90,
    category: "B",
    friction_surface_class: "A",
    hole_type: "normal",
    primary_web_thickness_mm: 8,
    primary_web_fu_mpa: 490,
    web_bearing_factor: 1,
  });
});

test("ec3 bolted moment connection sample matches the API's hand-checked heavy fixture", () => {
  // easuys-structural-tools-api data/fixtures/ec3_bolted_moment_connection_heavy_sample.json (EN 1993-1-8 hand case, PASS 96 %).
  const sample = TOOL_CATALOG.ec3_bolted_moment_connection.sample;
  assert.equal(sample.end_plate.height_mm, 800);
  assert.deepEqual(sample.bolts.rows.map((row) => row.vertical_position_mm), [750, 621, 521]);
  assert.equal(sample.bolts.edge_distance_horizontal_mm, 80);
  assert.equal(sample.bolts.edge_distance_vertical_top_mm, 50);
  assert.equal(sample.bolts.edge_distance_vertical_bottom_mm, 521);
  assert.equal(sample.loads.moment_knm, 600);
});

test("ec3 bolted moment connection form metadata builds the API payload", () => {
  const payload = buildPayloadFromFormValues("ec3_bolted_moment_connection", {
    "column.steel_grade": "S355",
    "beam.steel_grade": "S355",
    "end_plate.steel_grade": "S355",
    "column.height_mm": "400",
    "column.width_mm": "300",
    "column.web_thickness_mm": "13.5",
    "column.flange_thickness_mm": "24",
    "column.root_radius_mm": "27",
    "beam.height_mm": "600",
    "beam.width_mm": "220",
    "beam.web_thickness_mm": "12",
    "beam.flange_thickness_mm": "19",
    "beam.root_radius_mm": "24",
    "end_plate.thickness_mm": "30",
    "end_plate.width_mm": "280",
    "end_plate.height_mm": "750",
    "welds.flange_throat_mm": "12",
    "welds.web_throat_mm": "8",
    "bolts.diameter_mm": "27",
    "bolts.bolt_class": "10.9",
    "bolts.horizontal_spacing_mm": "120",
    "bolts.edge_distance_horizontal_mm": "50",
    "bolts.edge_distance_vertical_top_mm": "70",
    "bolts.edge_distance_vertical_bottom_mm": "70",
    "bolts.rows.0.vertical_position_mm": "500",
    "bolts.rows.1.vertical_position_mm": "600",
    "bolts.rows.2.vertical_position_mm": "680",
    "loads.moment_knm": "500",
    "loads.shear_kn": "200",
    "loads.axial_kn": "0",
  });

  assert.equal(payload.column.profile, "HEB400");
  assert.equal(payload.beam.profile, "IPE600");
  assert.equal(payload.column.height_mm, 400);
  assert.equal(payload.beam.flange_thickness_mm, 19);
  assert.equal(payload.end_plate.thickness_mm, 30);
  assert.equal(payload.welds.flange_throat_mm, 12);
  assert.equal(payload.bolts.diameter_mm, 27);
  assert.equal(payload.bolts.bolt_class, "10.9");
  assert.deepEqual(payload.bolts.rows, [
    { row_id: 1, vertical_position_mm: 500, number_of_bolts: 2 },
    { row_id: 2, vertical_position_mm: 600, number_of_bolts: 2 },
    { row_id: 3, vertical_position_mm: 680, number_of_bolts: 2 },
  ]);
  assert.deepEqual(payload.loads, { moment_knm: 500, shear_kn: 200, axial_kn: 0 });
  assert.equal(payload.connection_type, "single_sided");
  assert.equal(payload.include_prying_action, true);
  assert.equal(payload.gamma_m2, 1.25);
});

test("masonry strength form metadata builds the API payload", () => {
  const payload = buildPayloadFromFormValues("ec6_masonry_strength", {
    unit_type: "calcium_silicate",
    unit_group: "group_2",
    mortar_type: "thin_layer",
    fb_mpa: "12.5",
    fm_mpa: "10",
    gamma_m: "2",
  });

  assert.deepEqual(payload, {
    unit_type: "calcium_silicate",
    unit_group: "group_2",
    mortar_type: "thin_layer",
    fb_mpa: 12.5,
    fm_mpa: 10,
    gamma_m: 2,
  });
});

test("beam bearing form metadata builds the API payload without the retired top_of_wall flag", () => {
  const payload = buildPayloadFromFormValues("ec6_beam_bearing", {
    fd_mpa: "2.8",
    unit_group: "group_1",
    n_edc_kn: "95",
    bearing_length_mm: "180",
    bearing_width_mm: "140",
    edge_distance_a1_mm: "0",
    wall_height_below_hc_mm: "450",
  });

  assert.deepEqual(payload, {
    fd_mpa: 2.8,
    unit_group: "group_1",
    n_edc_kn: 95,
    bearing_length_mm: 180,
    bearing_width_mm: 140,
    edge_distance_a1_mm: 0,
    wall_height_below_hc_mm: 450,
  });
  assert.ok(!TOOL_CATALOG.ec6_beam_bearing.form.fields.some((field) => field.name === "top_of_wall"));
  assert.ok(!("top_of_wall" in TOOL_CATALOG.ec6_beam_bearing.sample));
});

test("masonry contact pressure form metadata builds the API payload", () => {
  const payload = buildPayloadFromFormValues("ec6_masonry_contact_pressure", {
    profile_name: "HE 240 A",
    beam_width_mm: "240",
    n_ed_kn: "64.03",
    masonry_thickness_mm: "140",
    support_length_mm: "140",
    fd_design_mpa: "3",
  });

  assert.deepEqual(payload, {
    beam_id: "B2.1",
    n_ed_kn: 64.03,
    profile_name: "HE 240 A",
    beam_width_mm: 240,
    masonry_thickness_mm: 140,
    support_length_mm: 140,
    fd_design_mpa: 3,
  });
});

test("masonry arch form metadata builds the API payload; an empty fill means no fill", () => {
  const payload = buildPayloadFromFormValues("masonry_arch_thrust_line", {
    shape: "segmental",
    span_m: "3",
    rise_m: "0.75",
    thickness_m: "0.22",
    unit_weight_kn_per_m3: "18",
    fill_height_above_crown_m: "",
    fill_unit_weight_kn_per_m3: "16",
    surcharge_kn_per_m2: "2.6",
    line_load_position_m: "0.75",
    variable_line_load_kn_per_m: "5",
    gamma_g: "1",
    gamma_q: "1.5",
    geometric_factor: "2",
  });

  assert.deepEqual(payload, {
    shape: "segmental",
    span_m: 3,
    rise_m: 0.75,
    thickness_m: 0.22,
    unit_weight_kn_per_m3: 18,
    fill_height_above_crown_m: "",
    fill_unit_weight_kn_per_m3: 16,
    surcharge_kn_per_m2: 2.6,
    line_load_position_m: 0.75,
    variable_line_load_kn_per_m: 5,
    gamma_g: 1,
    gamma_q: 1.5,
    geometric_factor: 2,
  });
});

test("masonry arch visualization draws the ring, the thrust line, the hinges and the load", () => {
  const xs = Array.from({ length: 5 }, (_, k) => k);
  const html = buildVisualizationHtml({
    calculator_id: "masonry_arch_thrust_line",
    result: {
      line_load_position_m: 1,
      q_limit_kn_per_m: 2.933333,
      q_limit_uls_kn_per_m: 5.866667,
      utilization_ratio: 0.68,
      hinges_uls: [{ x_m: 0, face: "extrados" }, { x_m: 1, face: "intrados" }, { x_m: 2, face: "extrados" }],
      drawing: {
        x_m: xs,
        intrados_m: [0, 0.6, 0.8, 0.6, 0],
        extrados_m: [0.1, 0.7, 0.9, 0.7, 0.1],
        thrust_line_uls_m: [0.1, 0.6, 0.9, 0.6, 0.1],
      },
    },
  }, "nl");
  assert.match(html, /<polygon/);
  assert.match(html, /<polyline/);
  assert.equal((html.match(/<circle/g) || []).length, 3);
  assert.match(html, /Drukkromme bij de grenslast/);
  assert.match(html, /of 2\.933 kN\/m/);
  assert.match(html, /5\.867 kN\/m/);
  assert.equal(buildVisualizationHtml({ calculator_id: "masonry_arch_thrust_line", result: { drawing: null } }, "en").includes("<polygon"), false);
});

test("in-plane shear wall form metadata builds the API payload", () => {
  const payload = buildPayloadFromFormValues("ec6_inplane_shear_wall", {
    length_mm: "1800",
    thickness_mm: "190",
    material_type: "calcium_silicate",
    fb_mpa: "20",
    fm_mpa: "12",
    mortar_class: "M10-M20",
    mortar_type: "general_purpose",
    n_ed_kn: "150",
    v_ed_kn: "45",
    m_ed_knm: "22.5",
    gamma_m: "2",
  });

  assert.deepEqual(payload, {
    length_mm: 1800,
    thickness_mm: 190,
    material_type: "calcium_silicate",
    fb_mpa: 20,
    fm_mpa: 12,
    mortar_class: "M10-M20",
    mortar_type: "general_purpose",
    n_ed_kn: 150,
    v_ed_kn: 45,
    m_ed_knm: 22.5,
    gamma_m: 2,
  });
});

test("lateral wall resistance form metadata builds the API payload", () => {
  const payload = buildPayloadFromFormValues("ec6_lateral_wall_resistance", {
    height_m: "3.2",
    length_m: "5",
    thickness_mm: "190",
    support_case: "top_bottom",
    fxk1_mpa: "0.2",
    fxk2_mpa: "0.4",
    n_ed_line_kn_per_m: "75.5",
    fd_mpa: "3.2",
    w_ed_kn_per_m2: "1.8",
    gamma_m: "2.5",
  });

  assert.deepEqual(payload, {
    height_m: 3.2,
    length_m: 5,
    thickness_mm: 190,
    support_case: "top_bottom",
    fxk1_mpa: 0.2,
    fxk2_mpa: 0.4,
    n_ed_line_kn_per_m: 75.5,
    fd_mpa: 3.2,
    w_ed_kn_per_m2: 1.8,
    gamma_m: 2.5,
  });
  // EN 1996-1-1 6.3.1(4)(i): the API needs f_d whenever a vertical load is entered; the sample carries one.
  assert.equal(TOOL_CATALOG.ec6_lateral_wall_resistance.sample.fd_mpa, 3);
  const fieldNames = TOOL_CATALOG.ec6_lateral_wall_resistance.form.fields.map((field) => field.name);
  assert.ok(!fieldNames.includes("material_type") && !fieldNames.includes("mortar_class"));
  assert.match(TOOL_CATALOG.ec6_lateral_wall_resistance.form.fields.find((field) => field.name === "fxk1_mpa").label.nl, /3\.10-ANB/);
  assert.match(TOOL_CATALOG.ec6_lateral_wall_resistance.form.fields.find((field) => field.name === "gamma_m").label.en, /2\.1-ANB/);
  assert.equal(TOOL_CATALOG.ec6_lateral_wall_resistance.sample.gamma_m, 2.5);
  // EN 1996-1-1 Annex E: condition E (four edges simply supported) and condition A (top edge free), API 2026-10-20.1.
  assert.deepEqual(
    TOOL_CATALOG.ec6_lateral_wall_resistance.form.fields.find((field) => field.name === "support_case").options,
    ["four_sides", "three_sides_top_free", "top_bottom", "left_right"]
  );
});

test("masonry horizontal capacity form metadata builds the API payload", () => {
  const payload = buildPayloadFromFormValues("ec6_masonry_horizontal_capacity", {
    length_mm: "1200",
    height_mm: "2600",
    thickness_mm: "190",
    n_walls: "1",
    compression_fraction: "0.6",
    material_type: "calcium_silicate",
    mortar_class: "M10-M20",
    fb_mpa: "15",
    tensile_strength_char_mpa: "0.5",
    gamma_m: "2.2",
  });

  assert.deepEqual(payload, {
    length_mm: 1200,
    height_mm: 2600,
    thickness_mm: 190,
    n_walls: 1,
    compression_fraction: 0.6,
    material_type: "calcium_silicate",
    mortar_class: "M10-M20",
    fb_mpa: 15,
    tensile_strength_char_mpa: 0.5,
    gamma_m: 2.2,
  });
});

test("axial screw form metadata builds nested spacing payload", () => {
  const payload = buildPayloadFromFormValues("ec5_axial_screw", {
    n: "6",
    d: "10",
    d1: "6.5",
    dh: "14",
    lef: "100",
    t_timber: "160",
    alpha: "30",
    rho_k: "430",
    rho_a: "350",
    f_ax_k: "0",
    f_head_k: "13",
    f_tens_k: "22000",
    f_ed: "30000",
    service_class: "2",
    load_duration: "Short-term",
    material_type: "GluedLaminated",
    "spacings.a1": "80",
    "spacings.a2": "55",
    "spacings.a1_cg": "105",
    "spacings.a2_cg": "45",
  });

  assert.deepEqual(payload, {
    n: 6,
    d: 10,
    d1: 6.5,
    dh: 14,
    lef: 100,
    t_timber: 160,
    alpha: 30,
    rho_k: 430,
    rho_a: 350,
    f_ax_k: 0,
    f_head_k: 13,
    f_tens_k: 22000,
    f_ed: 30000,
    service_class: 2,
    load_duration: "Short-term",
    material_type: "GluedLaminated",
    spacings: {
      a1: 80,
      a2: 55,
      a1_cg: 105,
      a2_cg: 45,
    },
  });
});

test("stabilizing force form metadata builds the API payload", () => {
  const payload = buildPayloadFromFormValues("ec5_stabilizing_force", {
    b_mm: "120",
    h_mm: "360",
    l_unbraced_mm: "6000",
    wood_grade: "GL28h",
    m_d_knm: "40",
    l_ef_factor: "0.9",
    n_d_compression_kn: "60",
  });

  assert.deepEqual(payload, {
    b_mm: 120,
    h_mm: 360,
    l_unbraced_mm: 6000,
    wood_grade: "GL28h",
    m_d_knm: 40,
    l_ef_factor: 0.9,
    n_d_compression_kn: 60,
  });
});

test("timber beam check form metadata builds the API payload", () => {
  const payload = buildPayloadFromFormValues("ec5_timber_beam_check", {
    span_m: "4.2",
    spacing_m: "0.7",
    b_mm: "63",
    h_mm: "175",
    wood_grade: "C18",
    climate_class: "1",
    q_permanent_kn_m2: "1",
    q_variable_kn_m2: "2",
  });

  assert.deepEqual(payload, {
    span_m: 4.2,
    spacing_m: 0.7,
    b_mm: 63,
    h_mm: 175,
    wood_grade: "C18",
    climate_class: 1,
    q_permanent_kn_m2: 1,
    q_variable_kn_m2: 2,
  });
});

test("timber member ULS 6-component form metadata builds the API payload", () => {
  const payload = buildPayloadFromFormValues("ec5_timber_member_uls_6_component", {
    b_mm: "120",
    h_mm: "360",
    l_ef_mm: "5000",
    wood_grade: "GL24h",
    n_ed_kn: "20",
    vy_ed_kn: "10",
    vz_ed_kn: "2",
    mt_ed_knm: "1",
    my_ed_knm: "18",
    mz_ed_knm: "2",
    k_mod: "0.8",
    support_condition: "fixed-pinned",
    lateral_restraint_type: "discrete",
    lateral_restraint_spacing_mm: "1250",
    load_position: "centroid",
  });

  assert.deepEqual(payload, {
    b_mm: 120,
    h_mm: 360,
    l_ef_mm: 5000,
    wood_grade: "GL24h",
    n_ed_kn: 20,
    vy_ed_kn: 10,
    vz_ed_kn: 2,
    mt_ed_knm: 1,
    my_ed_knm: 18,
    mz_ed_knm: 2,
    k_mod: 0.8,
    support_condition: "fixed-pinned",
    lateral_restraint_type: "discrete",
    lateral_restraint_spacing_mm: 1250,
    load_position: "centroid",
  });
});

test("joist spacing optimizer form metadata builds the API payload", () => {
  const payload = buildPayloadFromFormValues("ec5_joist_spacing_optimizer", {
    span_m: "4.2",
    b_mm: "63",
    h_mm: "175",
    wood_grade: "C18",
    climate_class: "1",
    q_permanent_kn_m2: "1",
    q_variable_kn_m2: "2",
    min_spacing_m: "0.2",
    max_spacing_m: "0.8",
    spacing_step_m: "0.02",
  });

  assert.deepEqual(payload, {
    span_m: 4.2,
    b_mm: 63,
    h_mm: 175,
    wood_grade: "C18",
    climate_class: 1,
    q_permanent_kn_m2: 1,
    q_variable_kn_m2: 2,
    min_spacing_m: 0.2,
    max_spacing_m: 0.8,
    spacing_step_m: 0.02,
  });
});

test("osb composite vibration form metadata builds the API payload", () => {
  const payload = buildPayloadFromFormValues("ec5_osb_composite_vibration", {
    span_m: "3.6",
    b_mm: "63",
    h_mm: "175",
    wood_grade: "C18",
    composite_factor: "1.15",
    load_n: "1000",
    limit_mm: "1.5",
  });

  assert.deepEqual(payload, {
    span_m: 3.6,
    b_mm: 63,
    h_mm: 175,
    wood_grade: "C18",
    composite_factor: 1.15,
    load_n: 1000,
    limit_mm: 1.5,
  });
});

test("steel-timber screw form metadata builds nested spacing payload", () => {
  const payload = buildPayloadFromFormValues("ec5_steel_timber_screw_connection", {
    config_type: "central",
    t_timber_1_mm: "50",
    t_timber_2_mm: "60",
    t_plate_mm: "6",
    n: "2",
    timber_type: "Hardwood",
    rho_k: "500",
    service_class: "3",
    load_duration: "Permanent",
    d_mm: "8",
    d_root_mm: "5.6",
    l_penetration_mm: "60",
    f_uk_mpa: "400",
    m_y_rk_nmm: "0",
    "spacings.a1_mm": "40",
    "spacings.a2_mm": "30",
    "spacings.a3t_mm": "60",
    "spacings.a4t_mm": "30",
    alpha_deg: "90",
    f_d_kn: "80",
  });

  assert.deepEqual(payload, {
    config_type: "central",
    t_timber_1_mm: 50,
    t_timber_2_mm: 60,
    t_plate_mm: 6,
    n: 2,
    timber_type: "Hardwood",
    rho_k: 500,
    service_class: 3,
    load_duration: "Permanent",
    d_mm: 8,
    d_root_mm: 5.6,
    l_penetration_mm: 60,
    f_uk_mpa: 400,
    m_y_rk_nmm: 0,
    spacings: {
      a1_mm: 40,
      a2_mm: 30,
      a3t_mm: 60,
      a4t_mm: 30,
    },
    alpha_deg: 90,
    f_d_kn: 80,
  });
});

test("steel-timber double-shear form metadata builds nested spacing payload", () => {
  const payload = buildPayloadFromFormValues("ec5_steel_timber_double_shear_connection", {
    t2_mm: "100",
    t_plate_mm: "8",
    n: "4",
    timber_type: "Softwood",
    rho_k: "350",
    service_class: "1",
    load_duration: "Medium-term",
    d_mm: "12",
    f_uk_mpa: "400",
    "spacings.a1_mm": "80",
    "spacings.a2_mm": "60",
    "spacings.a3t_mm": "100",
    "spacings.a4t_mm": "40",
    alpha_deg: "0",
    f_d_kn: "35",
  });

  assert.deepEqual(payload, {
    t2_mm: 100,
    t_plate_mm: 8,
    n: 4,
    timber_type: "Softwood",
    rho_k: 350,
    service_class: 1,
    load_duration: "Medium-term",
    d_mm: 12,
    f_uk_mpa: 400,
    spacings: {
      a1_mm: 80,
      a2_mm: 60,
      a3t_mm: 100,
      a4t_mm: 40,
    },
    alpha_deg: 0,
    f_d_kn: 35,
  });
});

test("steel-timber five-member form metadata builds nested spacing payload", () => {
  const payload = buildPayloadFromFormValues("ec5_steel_timber_five_member_connection", {
    t_w1_mm: "80",
    t_w2_mm: "100",
    t_plate_mm: "8",
    n: "4",
    timber_type: "Softwood",
    rho_k: "350",
    service_class: "1",
    load_duration: "Medium-term",
    d_mm: "12",
    f_uk_mpa: "400",
    "spacings.a1_mm": "80",
    "spacings.a2_mm": "60",
    "spacings.a3t_mm": "100",
    "spacings.a4t_mm": "40",
    alpha_deg: "0",
    f_d_kn: "70",
  });

  assert.deepEqual(payload, {
    t_w1_mm: 80,
    t_w2_mm: 100,
    t_plate_mm: 8,
    n: 4,
    timber_type: "Softwood",
    rho_k: 350,
    service_class: 1,
    load_duration: "Medium-term",
    d_mm: 12,
    f_uk_mpa: 400,
    spacings: {
      a1_mm: 80,
      a2_mm: 60,
      a3t_mm: 100,
      a4t_mm: 40,
    },
    alpha_deg: 0,
    f_d_kn: 70,
  });
});

test("timber-timber single-shear form metadata builds nested spacing payload", () => {
  const payload = buildPayloadFromFormValues("ec5_timber_timber_single_shear_connection", {
    t1_mm: "90",
    t2_mm: "70",
    n: "5",
    timber_type_1: "Glulam",
    timber_type_2: "LVL",
    rho_k_1: "430",
    rho_k_2: "500",
    service_class_1: "1",
    service_class_2: "2",
    load_duration: "Medium-term",
    fastener_type: "Bolt",
    d_mm: "12",
    f_uk_mpa: "500",
    pre_drilled: true,
    use_rope_effect: false,
    f_ax_rk_n: "0",
    "spacings.a1_mm": "100",
    "spacings.a2_mm": "55",
    "spacings.a3t_mm": "125",
    "spacings.a3c_mm": "190",
    "spacings.a4t_mm": "80",
    "spacings.a4c_mm": "45",
    alpha_deg: "30",
    f_v_ed_kn: "18.5",
  });

  assert.deepEqual(payload, {
    t1_mm: 90,
    t2_mm: 70,
    n: 5,
    timber_type_1: "Glulam",
    timber_type_2: "LVL",
    rho_k_1: 430,
    rho_k_2: 500,
    service_class_1: 1,
    service_class_2: 2,
    load_duration: "Medium-term",
    fastener_type: "Bolt",
    d_mm: 12,
    f_uk_mpa: 500,
    pre_drilled: true,
    use_rope_effect: false,
    f_ax_rk_n: 0,
    spacings: {
      a1_mm: 100,
      a2_mm: 55,
      a3t_mm: 125,
      a3c_mm: 190,
      a4t_mm: 80,
      a4c_mm: 45,
    },
    alpha_deg: 30,
    f_v_ed_kn: 18.5,
  });
});

test("toothed-plate connection form metadata builds nested spacing payload", () => {
  const payload = buildPayloadFromFormValues("ec5_toothed_plate_connection", {
    t1_mm: "80",
    t2_mm: "80",
    n: "4",
    timber_type_1: "Softwood",
    timber_type_2: "Softwood",
    rho_k_1: "350",
    rho_k_2: "350",
    service_class_1: "1",
    service_class_2: "1",
    load_duration: "Medium-term",
    connector_type: "C1-C9",
    dc_mm: "75",
    he_mm: "17",
    d_mm: "12",
    f_uk_mpa: "500",
    "spacings.a1_mm": "140",
    "spacings.a2_mm": "95",
    "spacings.a3t_mm": "120",
    "spacings.a3c_mm": "95",
    "spacings.a4t_mm": "50",
    "spacings.a4c_mm": "50",
    alpha_deg: "0",
    f_v_ed_kn: "40",
  });

  assert.deepEqual(payload, {
    t1_mm: 80,
    t2_mm: 80,
    n: 4,
    timber_type_1: "Softwood",
    timber_type_2: "Softwood",
    rho_k_1: 350,
    rho_k_2: 350,
    service_class_1: 1,
    service_class_2: 1,
    load_duration: "Medium-term",
    connector_type: "C1-C9",
    dc_mm: 75,
    he_mm: 17,
    d_mm: 12,
    f_uk_mpa: 500,
    spacings: {
      a1_mm: 140,
      a2_mm: 95,
      a3t_mm: 120,
      a3c_mm: 95,
      a4t_mm: 50,
      a4c_mm: 50,
    },
    alpha_deg: 0,
    f_v_ed_kn: 40,
  });
});

test("timber-timber double-shear form metadata builds nested spacing payload", () => {
  const payload = buildPayloadFromFormValues("ec5_timber_timber_double_shear_connection", {
    t1_mm: "50",
    t2_mm: "100",
    n: "4",
    timber_type_outer: "Softwood",
    timber_type_inner: "Softwood",
    rho_k_outer: "420",
    rho_k_inner: "420",
    service_class_outer: "2",
    service_class_inner: "2",
    load_duration: "Short-term",
    fastener_type: "Bolt",
    d_mm: "12",
    f_uk_mpa: "500",
    pre_drilled: false,
    use_rope_effect: false,
    f_ax_rk_n: "0",
    "spacings.a1_mm": "90",
    "spacings.a2_mm": "60",
    "spacings.a3t_mm": "120",
    "spacings.a3c_mm": "180",
    "spacings.a4t_mm": "70",
    "spacings.a4c_mm": "45",
    alpha_deg: "30",
    f_v_ed_kn: "35",
  });

  assert.deepEqual(payload, {
    t1_mm: 50,
    t2_mm: 100,
    n: 4,
    timber_type_outer: "Softwood",
    timber_type_inner: "Softwood",
    rho_k_outer: 420,
    rho_k_inner: 420,
    service_class_outer: 2,
    service_class_inner: 2,
    load_duration: "Short-term",
    fastener_type: "Bolt",
    d_mm: 12,
    f_uk_mpa: 500,
    pre_drilled: false,
    use_rope_effect: false,
    f_ax_rk_n: 0,
    spacings: {
      a1_mm: 90,
      a2_mm: 60,
      a3t_mm: 120,
      a3c_mm: 180,
      a4t_mm: 70,
      a4c_mm: 45,
    },
    alpha_deg: 30,
    f_v_ed_kn: 35,
  });
});

test("all first-wave tools expose form metadata", () => {
  assert.deepEqual(
    Object.entries(TOOL_CATALOG).filter(([, tool]) => !tool.form).map(([toolId]) => toolId),
    []
  );
  assert.equal(buildPayloadFromFormValues("unknown_tool", {}), null);
});

test("supporting tool result summaries format returned API fields only", () => {
  const composite = buildResultSummaryItems({
    calculator_id: "beam_composite_shear_stress",
    result: {
      tau_n_per_mm2: 1.118283,
      neutral_axis_y_mm: 208,
      transformed_inertia_i_prime_mm4: 328462628.571429,
      static_moment_s_prime_mm3: 1101942.857143,
      actual_width_at_target_mm: 300,
      warning_codes: [],
    },
  }, "en");

  assert.deepEqual(composite, [
    { label: "Tau", value: "1.118 N/mm2" },
    { label: "Neutral axis", value: "208 mm" },
    { label: "I'", value: "328462628.6 mm4" },
    { label: "S'", value: "1101942.9 mm3" },
    { label: "Width", value: "300 mm" },
    { label: "Warnings", value: "None" },
  ]);

  const continuousStrip = buildResultSummaryItems({
    calculator_id: "beam_continuous_strip",
    status: "ok",
    result: {
      response: {
        max_moment_knm: { absolute_value: 8.469483 },
        max_shear_kn: { absolute_value: 11.953366 },
        max_deflection_mm: { absolute_value: 1.796414 },
        reactions: [{ ry_kn: 8.711306 }, { ry_kn: 16.959094 }],
      },
      warning_codes: ["UNIFORM_LOAD_FULL_LENGTH_ONLY"],
    },
  }, "en");

  assert.deepEqual(continuousStrip, [
    { label: "Status", value: "OK" },
    { label: "Max |M|", value: "8.469 kNm" },
    { label: "Max |V|", value: "11.953 kN" },
    { label: "Max deflection", value: "1.796 mm" },
    { label: "Inner-left reaction", value: "16.959 kN" },
    { label: "Warnings", value: "UNIFORM_LOAD_FULL_LENGTH_ONLY" },
  ]);

  const simpleBeam = buildResultSummaryItems({
    calculator_id: "beam_simple_diagrams",
    result: {
      cases: {
        uls: {
          m_max_knm: 71.484375,
          v_max_kn: 38.4375,
          reactions: {
            left_kn: 38.4375,
            right_kn: 38.4375,
          },
        },
        sls: {
          m_max_knm: 48.4375,
          v_max_kn: 26.25,
        },
      },
      warning_codes: ["SOURCE_SIMPLIFIED_MAXIMA"],
    },
  }, "en");

  assert.deepEqual(simpleBeam, [
    { label: "ULS Mmax", value: "71.484 kNm" },
    { label: "ULS Vmax", value: "38.438 kN" },
    { label: "SLS Mmax", value: "48.438 kNm" },
    { label: "SLS Vmax", value: "26.25 kN" },
    { label: "ULS R left", value: "38.438 kN" },
    { label: "ULS R right", value: "38.438 kN" },
    { label: "Warnings", value: "SOURCE_SIMPLIFIED_MAXIMA" },
  ]);

  const fixityBracket = buildResultSummaryItems({
    calculator_id: "beam_support_fixity_bracketing",
    status: "ok",
    result: {
      fixed_case: {
        max_moment_knm: { absolute_value: 19.734263 },
      },
      pinned_case: {
        max_moment_knm: { absolute_value: 20.364618 },
      },
      average_response: {
        max_abs_moment_knm: 15.832047,
        max_abs_deflection_mm: 19.540241,
      },
      warning_codes: ["AVERAGE_RESPONSE_IS_HEURISTIC"],
    },
  }, "en");

  assert.deepEqual(fixityBracket, [
    { label: "Status", value: "OK" },
    { label: "Fixed Mmax", value: "19.734 kNm" },
    { label: "Pinned Mmax", value: "20.365 kNm" },
    { label: "Average |M|max", value: "15.832 kNm" },
    { label: "Average deflection", value: "19.54 mm" },
    { label: "Warnings", value: "AVERAGE_RESPONSE_IS_HEURISTIC" },
  ]);

  const springCalibration = buildResultSummaryItems({
    calculator_id: "beam_spring_calibration",
    status: "ok",
    result: {
      target_moment_knm: 119.05,
      calibration: {
        calibrated_stiffness_n_per_m: 30518578.094482,
        measured_value: 119.096041,
      },
      response: {
        reactions: [{ ry_kn: -64.183716 }, { ry_kn: -209.509131 }],
        max_deflection_mm: { absolute_value: 26.859422 },
      },
      warning_codes: ["BISECTION_CALIBRATION"],
    },
  }, "en");

  assert.deepEqual(springCalibration, [
    { label: "Status", value: "OK" },
    { label: "Target moment", value: "119 kNm" },
    { label: "Calibrated spring", value: "30518578.1 N/m" },
    { label: "Measured moment", value: "119.1 kNm" },
    { label: "Spring reaction", value: "-209.5 kN" },
    { label: "Max deflection", value: "26.859 mm" },
    { label: "Warnings", value: "BISECTION_CALIBRATION" },
  ]);
});

test("EC1 result summaries format returned API fields only", () => {
  const roofLoads = buildResultSummaryItems({
    calculator_id: "ec1_roof_loads",
    result: {
      overall_status: "PASS",
      governing_variable_load_kn_m2: 0.73112,
      governing_variable_load_kind: "maintenance_formula",
      snow_load_kn_m2: 0.266667,
      maintenance_load_formula_kn_m2: 0.73112,
      snow_shape_coefficient_mu1: 0.533333,
      warning_codes: ["MAINTENANCE_FORMULA_GOVERNS"],
    },
  }, "en");

  assert.deepEqual(roofLoads, [
    { label: "Status", value: "PASS" },
    { label: "Governing load", value: "0.731 kN/m2" },
    { label: "Governing type", value: "maintenance_formula" },
    { label: "Snow load", value: "0.267 kN/m2" },
    { label: "Maintenance formula", value: "0.731 kN/m2" },
    { label: "mu1", value: "0.533" },
    { label: "Warnings", value: "MAINTENANCE_FORMULA_GOVERNS" },
  ]);
});

test("EC2 result summaries format returned API fields only", () => {
  const section = buildResultSummaryItems({
    calculator_id: "ec2_rectangular_section_capacity",
    result: {
      overall_status: "FAIL",
      governing_capacity_knm: 205.936941,
      uls_capacity_knm: 394.46376,
      sls_characteristic_capacity_knm: 205.936941,
      sls_frequent_capacity_knm: 208.101957,
      max_utilization: 1.01973,
      governing_curvature_per_m: -0.007912,
      governing_curvature_abs_per_m: 0.007912,
      warning_codes: [
        "SLS_CHARACTERISTIC_MOMENT_CHECK_FAILED",
        "SLS_FREQUENT_MOMENT_CHECK_FAILED",
      ],
    },
  }, "en");

  assert.deepEqual(section, [
    { label: "Status", value: "FAIL" },
    { label: "Governing capacity", value: "205.9 kNm" },
    { label: "ULS capacity", value: "394.5 kNm" },
    { label: "SLS characteristic", value: "205.9 kNm" },
    { label: "SLS frequent", value: "208.1 kNm" },
    { label: "Max utilization", value: "1.02" },
    { label: "Governing kappa", value: "-0.008 1/m" },
    { label: "|kappa|", value: "0.008 1/m" },
    { label: "Warnings", value: "SLS_CHARACTERISTIC_MOMENT_CHECK_FAILED, SLS_FREQUENT_MOMENT_CHECK_FAILED" },
  ]);
});

test("masonry result summaries format returned API fields only", () => {
  const masonry = buildResultSummaryItems({
    calculator_id: "ec6_masonry_strength",
    status: "ok",
    result: {
      fk_mpa: 7.715799694536624,
      fd_mpa: 4.538705702668603,
      check_passed: true,
    },
  }, "en");

  assert.deepEqual(masonry, [
    { label: "Status", value: "OK" },
    { label: "fk", value: "7.716 MPa" },
    { label: "fd", value: "4.539 MPa" },
    { label: "Check", value: "PASS" },
  ]);

  const lateral = buildResultSummaryItems({
    calculator_id: "ec6_lateral_wall_resistance",
    result: {
      overall_status: "PASS",
      axis_1_utilization_ratio: 0.2223157894736842,
      axis_2_utilization_ratio: 0.6034285714285714,
      bending_model: "two_way",
      warning_codes: ["ALPHA2_CLAMPED_TO_TABLE_EDGE"],
    },
  }, "en");

  assert.deepEqual(lateral, [
    { label: "Status", value: "PASS" },
    { label: "Axis 1 utilization", value: "0.222" },
    { label: "Axis 2 utilization", value: "0.603" },
    { label: "Model", value: "two_way" },
    { label: "Warnings", value: "ALPHA2_CLAMPED_TO_TABLE_EDGE" },
  ]);

  const horizontal = buildResultSummaryItems({
    calculator_id: "ec6_masonry_horizontal_capacity",
    result: {
      overall_status: "PASS",
      combined_capacity_kn: 2.4533793103448276,
      governing_per_wall_kn: 1.2266896551724138,
      governing_mode: "bending",
      warning_codes: ["NO_AXIAL_LOAD_QUICK_CHECK"],
    },
  }, "en");

  assert.deepEqual(horizontal, [
    { label: "Status", value: "PASS" },
    { label: "Combined capacity", value: "2.453 kN" },
    { label: "Governing per wall", value: "1.227 kN" },
    { label: "Governing mode", value: "bending" },
    { label: "Warnings", value: "NO_AXIAL_LOAD_QUICK_CHECK" },
  ]);

  const contactPressure = buildResultSummaryItems({
    calculator_id: "ec6_masonry_contact_pressure",
    result: {
      overall_status: "PASS",
      sigma_d_mpa: 1.905654761904762,
      f_rdc_mpa: 3,
      utilization_percent: 63.52182539682539,
      required_length_mm: 88.93055555555556,
      warning_codes: [],
    },
  }, "en");

  assert.deepEqual(contactPressure, [
    { label: "Status", value: "PASS" },
    { label: "Contact pressure", value: "1.906 MPa" },
    { label: "Resistance", value: "3 MPa" },
    { label: "Utilization", value: "63.522 %" },
    { label: "Required length", value: "88.931 mm" },
    { label: "Warnings", value: "None" },
  ]);
  assert.deepEqual(buildResultSummaryItems({ calculator_id: "unknown", result: {} }, "en"), []);
});

test("ec3 result summaries format returned API fields only", () => {
  const torsion = buildResultSummaryItems({
    calculator_id: "ec3_bolt_group_torsion",
    result: {
      overall_status: "PASS",
      critical_bolt_id: 2,
      max_bolt_force_kn: 55.901699,
      shear_resistance_per_bolt_kn: 94.08,
      utilization_percent: 59.4,
      warning_codes: ["SHEAR_RESISTANCE_GOVERNS"],
    },
  }, "en");

  assert.deepEqual(torsion, [
    { label: "Status", value: "PASS" },
    { label: "Critical bolt", value: "2" },
    { label: "Max bolt force", value: "55.902 kN" },
    { label: "Shear resistance/bolt", value: "94.08 kN" },
    { label: "Utilization", value: "59.4 %" },
    { label: "Warnings", value: "SHEAR_RESISTANCE_GOVERNS" },
  ]);

  const splice = buildResultSummaryItems({
    calculator_id: "ec3_splice_moment_connection",
    result: {
      overall_status: "PASS",
      mj_rd_knm: 166.707113,
      sj_ini_knm_per_rad: 200118.4059,
      utilization_percent: 90,
      compression_flange_governs: true,
      warning_codes: ["COMPRESSION_FLANGE_GOVERNS"],
    },
  }, "en");

  assert.deepEqual(splice, [
    { label: "Status", value: "PASS" },
    { label: "Mj,Rd", value: "166.7 kNm" },
    { label: "Sj,ini", value: "200118.4 kNm/rad" },
    { label: "Utilization", value: "90 %" },
    { label: "Compression flange governs", value: "PASS" },
    { label: "Warnings", value: "COMPRESSION_FLANGE_GOVERNS" },
  ]);

  const doubleSided = buildResultSummaryItems({
    calculator_id: "ec3_double_sided_web_connection",
    result: {
      overall_status: "PASS",
      critical_component: "Moment Resistance",
      max_utilization: 0.877205,
      moment_resistance_knm: 17.099775,
      primary_web_bearing_capacity_kn: 170.236018,
      warning_codes: ["COMPRESSION_REDUCTION_APPLIED", "SECONDARY_FLANGE_COMPRESSION_GOVERNS"],
    },
  }, "en");

  assert.deepEqual(doubleSided, [
    { label: "Status", value: "PASS" },
    { label: "Critical", value: "Moment Resistance" },
    { label: "Max utilization", value: "0.877" },
    { label: "Moment resistance", value: "17.1 kNm" },
    { label: "Primary web bearing", value: "170.2 kN" },
    { label: "Warnings", value: "COMPRESSION_REDUCTION_APPLIED, SECONDARY_FLANGE_COMPRESSION_GOVERNS" },
  ]);

  const bolt = buildResultSummaryItems({
    calculator_id: "ec3_bolted_lap_joint",
    result: {
      overall_status: "PASS",
      governing_resistance_kn: 295.36,
      utilization_percent: 50.8,
      governing_mode: "net section",
      geometry_warning_count: 0,
      warning_codes: [],
    },
  }, "en");

  assert.deepEqual(bolt, [
    { label: "Status", value: "PASS" },
    { label: "Governing resistance", value: "295.4 kN" },
    { label: "Utilization", value: "50.8 %" },
    { label: "Governing", value: "net section" },
    { label: "Geometry warnings", value: "0" },
    { label: "Warnings", value: "None" },
  ]);

  const moment = buildResultSummaryItems({
    calculator_id: "ec3_bolted_moment_connection",
    result: {
      overall_status: "PASS",
      mj_rd_knm: 816.149139,
      sj_ini_knm_per_rad: 110909.634316,
      utilization_percent: 96.7,
      critical_component: "Column web panel shear",
      geometry_warning_count: 0,
      warning_codes: [],
    },
  }, "en");

  assert.deepEqual(moment, [
    { label: "Status", value: "PASS" },
    { label: "Mj,Rd", value: "816.1 kNm" },
    { label: "Sj,ini", value: "110909.6 kNm/rad" },
    { label: "Utilization", value: "96.7 %" },
    { label: "Critical", value: "Column web panel shear" },
    { label: "Geometry warnings", value: "0" },
    { label: "Warnings", value: "None" },
  ]);

  const weld = buildResultSummaryItems({
    calculator_id: "ec3_fillet_weld",
    result: {
      overall_status: "FAIL",
      verification_method: "directional",
      utilization_percent: 107,
      geometry_check: { geometry_check_passed: true },
      warning_codes: ["DIRECTIONAL_CRITERION_1_FAILED"],
    },
  }, "en");

  assert.deepEqual(weld, [
    { label: "Status", value: "FAIL" },
    { label: "Method", value: "directional" },
    { label: "Utilization", value: "107 %" },
    { label: "Geometry", value: "PASS" },
    { label: "Warnings", value: "DIRECTIONAL_CRITERION_1_FAILED" },
  ]);

  const plate = buildResultSummaryItems({
    calculator_id: "ec3_plate_tension",
    result: {
      overall_status: "FAIL",
      n_rd_kn: 105.75,
      utilization_percent: 151.3,
      governing_criterion: "net_section",
      warning_codes: ["NET_SECTION_GOVERNS", "NET_SECTION_FAILED"],
    },
  }, "en");

  assert.deepEqual(plate, [
    { label: "Status", value: "FAIL" },
    { label: "NRd", value: "105.8 kN" },
    { label: "Utilization", value: "151.3 %" },
    { label: "Governing", value: "net_section" },
    { label: "Warnings", value: "NET_SECTION_GOVERNS, NET_SECTION_FAILED" },
  ]);

  const section = buildResultSummaryItems({
    calculator_id: "ec3_steel_section_check",
    result: {
      overall_status: "PASS",
      section_class: 1,
      critical_check: "Deflection",
      utilization_percent: 95.6,
      resistances: {
        m_y_rd_knm: 130.143,
        vz_rd_kn: 392.038038,
      },
      warning_codes: [],
    },
  }, "en");

  assert.deepEqual(section, [
    { label: "Status", value: "PASS" },
    { label: "Section class", value: "1" },
    { label: "Critical", value: "Deflection" },
    { label: "Utilization", value: "95.6 %" },
    { label: "My,Rd", value: "130.1 kNm" },
    { label: "Vz,Rd", value: "392 kN" },
    { label: "Warnings", value: "None" },
  ]);

  const ltb = buildResultSummaryItems({
    calculator_id: "ec3_lateral_torsional_buckling",
    result: {
      overall_status: "PASS",
      mb_rd_knm: 46.987879,
      utilization_percent: 85.1283,
      lambda_lt: 1.454546,
      ltb_required: true,
      warning_codes: [],
    },
  }, "en");

  assert.deepEqual(ltb, [
    { label: "Status", value: "PASS" },
    { label: "Mb,Rd", value: "46.988 kNm" },
    { label: "Utilization", value: "85.128 %" },
    { label: "Lambda LT", value: "1.455" },
    { label: "LTB required", value: "true" },
    { label: "Warnings", value: "None" },
  ]);

  const optimizer = buildResultSummaryItems({
    calculator_id: "ec3_profile_optimizer",
    result: {
      overall_status: "PASS",
      optimized_profile: {
        profile_name: "IPE 240",
        total_weight_kg: 153.5,
        utilization_percent: 95.6,
      },
      suitable_count: 1,
      warning_codes: ["SOME_CANDIDATES_FAILED"],
    },
  }, "en");

  assert.deepEqual(optimizer, [
    { label: "Status", value: "PASS" },
    { label: "Profile", value: "IPE 240" },
    { label: "Total weight", value: "153.5 kg" },
    { label: "Utilization", value: "95.6 %" },
    { label: "Suitable", value: "1" },
    { label: "Warnings", value: "SOME_CANDIDATES_FAILED" },
  ]);
});

test("ec5 result summaries format returned API fields only", () => {
  const axial = buildResultSummaryItems({
    calculator_id: "ec5_axial_screw",
    status: "review",
    result: {
      design_capacity_n: 4819.942799650245,
      utilization_ratio: 5.186783544778602,
      governing_failure_mode: "Head pull-through",
      check_passed: false,
    },
  }, "en");

  assert.deepEqual(axial, [
    { label: "Status", value: "REVIEW" },
    { label: "Design capacity", value: "4819.9 N" },
    { label: "Utilization", value: "5.187" },
    { label: "Governing mode", value: "Head pull-through" },
    { label: "Check", value: "FAIL" },
  ]);

  const stabilizing = buildResultSummaryItems({
    calculator_id: "ec5_stabilizing_force",
    status: "ok",
    result: {
      f_d_kn: 0.03678971926374336,
      lambda_rel_m: 0.8156473902861856,
      k_crit: 0.9482644572853609,
      warning_codes: [],
    },
  }, "en");

  assert.deepEqual(stabilizing, [
    { label: "Status", value: "OK" },
    { label: "Fd", value: "0.037 kN" },
    { label: "lambda rel,m", value: "0.816" },
    { label: "kcrit", value: "0.948" },
    { label: "Warnings", value: "None" },
  ]);

  const timberBeam = buildResultSummaryItems({
    calculator_id: "ec5_timber_beam_check",
    result: {
      overall_status: "PASS",
      uc_bending: 0.465958033125,
      uc_shear: 0.17473426242187495,
      w_fin_mm: 7.46298432,
      f1_hz: 12.98299870898008,
      warning_codes: [],
    },
  }, "en");

  assert.deepEqual(timberBeam, [
    { label: "Status", value: "PASS" },
    { label: "Bending UC", value: "0.466" },
    { label: "Shear UC", value: "0.175" },
    { label: "Final deflection", value: "7.463 mm" },
    { label: "Frequency f1", value: "12.983 Hz" },
    { label: "Warnings", value: "None" },
  ]);

  const timberMemberUls = buildResultSummaryItems({
    calculator_id: "ec5_timber_member_uls_6_component",
    result: {
      overall_status: "PASS",
      max_utilization: 0.5952811535493826,
      critical_check: "Tension Bending",
      k_crit: 1,
      kc_z: 1,
      warning_codes: ["DISCRETE_LATERAL_RESTRAINT", "ROLLING_SHEAR_CHECK_INCLUDED"],
    },
  }, "en");

  assert.deepEqual(timberMemberUls, [
    { label: "Status", value: "PASS" },
    { label: "Max utilization", value: "0.595" },
    { label: "Critical check", value: "Tension Bending" },
    { label: "kcrit", value: "1" },
    { label: "kc,z", value: "1" },
    { label: "Warnings", value: "DISCRETE_LATERAL_RESTRAINT, ROLLING_SHEAR_CHECK_INCLUDED" },
  ]);

  const joistOptimizer = buildResultSummaryItems({
    calculator_id: "ec5_joist_spacing_optimizer",
    result: {
      overall_status: "PASS",
      recommended_spacing_cm: 80,
      adequate_spacing_count: 31,
      source_first_adequate_spacing_m: 0.2,
      warning_codes: [],
    },
  }, "en");

  assert.deepEqual(joistOptimizer, [
    { label: "Status", value: "PASS" },
    { label: "Recommended spacing", value: "80 cm" },
    { label: "Passing spacings", value: "31" },
    { label: "Source first OK", value: "0.2 m" },
    { label: "Warnings", value: "None" },
  ]);

  const osbComposite = buildResultSummaryItems({
    calculator_id: "ec5_osb_composite_vibration",
    result: {
      overall_status: "PASS",
      composite_deflection_mm: 1.0793148880105403,
      base_deflection_mm: 1.2412121212121212,
      reduction_percent: 13.043478260869556,
      warning_codes: [],
    },
  }, "en");

  assert.deepEqual(osbComposite, [
    { label: "Status", value: "PASS" },
    { label: "Composite deflection", value: "1.079 mm" },
    { label: "Without OSB", value: "1.241 mm" },
    { label: "Reduction", value: "13.043 %" },
    { label: "Warnings", value: "None" },
  ]);

  const steelTimber = buildResultSummaryItems({
    calculator_id: "ec5_steel_timber_screw_connection",
    result: {
      overall_status: "PASS",
      r_d_kn: 21.529478806244654,
      utilization_ratio: 0.9289588559012851,
      governing_mode: "Interpolated",
      warning_codes: [],
    },
  }, "en");

  assert.deepEqual(steelTimber, [
    { label: "Status", value: "PASS" },
    { label: "Rd", value: "21.529 kN" },
    { label: "Utilization", value: "0.929" },
    { label: "Governing mode", value: "Interpolated" },
    { label: "Warnings", value: "None" },
  ]);

  const steelTimberDouble = buildResultSummaryItems({
    calculator_id: "ec5_steel_timber_double_shear_connection",
    result: {
      overall_status: "PASS",
      r_d_kn: 43.945867167471135,
      utilization_ratio: 0.796434392035552,
      f_v_rk_per_shear_plane_kn: 8.926504268392575,
      governing_mode: "Interpolated (Mode k/Mode m)",
      warning_codes: ["INTERMEDIATE_PLATE_INTERPOLATION"],
    },
  }, "en");

  assert.deepEqual(steelTimberDouble, [
    { label: "Status", value: "PASS" },
    { label: "Rd", value: "43.946 kN" },
    { label: "Utilization", value: "0.796" },
    { label: "Fv,Rk plane", value: "8.927 kN" },
    { label: "Governing mode", value: "Interpolated (Mode k/Mode m)" },
    { label: "Warnings", value: "INTERMEDIATE_PLATE_INTERPOLATION" },
  ]);

  const steelTimberFive = buildResultSummaryItems({
    calculator_id: "ec5_steel_timber_five_member_connection",
    result: {
      overall_status: "PASS",
      r_d_kn: 87.89173433494227,
      utilization_ratio: 0.796434392035552,
      r_k_per_fastener_kn: 35.7060170735703,
      governing_mode: "Interpolated (Mode k/Mode m)",
      warning_codes: ["INTERMEDIATE_PLATE_INTERPOLATION"],
    },
  }, "en");

  assert.deepEqual(steelTimberFive, [
    { label: "Status", value: "PASS" },
    { label: "Rd", value: "87.892 kN" },
    { label: "Utilization", value: "0.796" },
    { label: "Rk per bolt", value: "35.706 kN" },
    { label: "Governing mode", value: "Interpolated (Mode k/Mode m)" },
    { label: "Warnings", value: "INTERMEDIATE_PLATE_INTERPOLATION" },
  ]);

  const timberTimber = buildResultSummaryItems({
    calculator_id: "ec5_timber_timber_single_shear_connection",
    result: {
      overall_status: "PASS",
      r_d_kn: 18.07582291764916,
      utilization_ratio: 0.8298377378633236,
      n_effective: 4,
      governing_mode: "Mode f (Two plastic hinges)",
      warning_codes: ["ROPE_EFFECT_INCLUDED"],
    },
  }, "en");

  assert.deepEqual(timberTimber, [
    { label: "Status", value: "PASS" },
    { label: "Rd", value: "18.076 kN" },
    { label: "Utilization", value: "0.83" },
    { label: "Effective n", value: "4" },
    { label: "Governing mode", value: "Mode f (Two plastic hinges)" },
    { label: "Warnings", value: "ROPE_EFFECT_INCLUDED" },
  ]);

  const timberDouble = buildResultSummaryItems({
    calculator_id: "ec5_timber_timber_double_shear_connection",
    result: {
      overall_status: "PASS",
      r_d_kn: 41.430188063468336,
      utilization_ratio: 0.8447946204439694,
      f_v_rk_per_shear_plane_kn: 7.480450622570672,
      governing_mode: "Mode j (One plastic hinge)",
      warning_codes: [],
    },
  }, "en");

  assert.deepEqual(timberDouble, [
    { label: "Status", value: "PASS" },
    { label: "Rd", value: "41.43 kN" },
    { label: "Utilization", value: "0.845" },
    { label: "Fv,Rk plane", value: "7.48 kN" },
    { label: "Governing mode", value: "Mode j (One plastic hinge)" },
    { label: "Warnings", value: "None" },
  ]);

  const toothedPlate = buildResultSummaryItems({
    calculator_id: "ec5_toothed_plate_connection",
    result: {
      overall_status: "PASS",
      r_d_kn: 44.93623302115343,
      r_d_plate_kn: 28.778690341144426,
      r_d_bolt_kn: 16.157542680008998,
      utilization_ratio: 0.8901502709666445,
      governing_bolt_mode: "Mode c (Complex embedment)",
      warning_codes: [],
    },
  }, "en");

  assert.deepEqual(toothedPlate, [
    { label: "Status", value: "PASS" },
    { label: "Total Rd", value: "44.936 kN" },
    { label: "Plate Rd", value: "28.779 kN" },
    { label: "Bolt Rd", value: "16.158 kN" },
    { label: "Utilization", value: "0.89" },
    { label: "Bolt mode", value: "Mode c (Complex embedment)" },
    { label: "Warnings", value: "None" },
  ]);
});

test("formatJson is stable", () => {
  assert.equal(formatJson({ b: 2, a: 1 }), '{\n  "b": 2,\n  "a": 1\n}');
});

test("result download helpers create stable JSON artifacts", () => {
  const response = {
    calculator_id: "ec5_osb_composite_vibration",
    result: { overall_status: "PASS" },
  };

  assert.equal(
    buildResultFilename("ec5_osb_composite_vibration", new Date("2026-06-02T05:00:00.000Z")),
    "ea-suys-ec5-osb-composite-vibration-20260602T050000Z.json"
  );
  assert.equal(buildResultDownloadText(response), formatJson(response));
  assert.equal(
    buildResultFilename("", new Date("2026-06-02T05:00:00.000Z")),
    "ea-suys-calculation-20260602T050000Z.json"
  );
});

test("html report model exposes returned API metadata", () => {
  const report = buildReportModel({
    calculator_id: "ec5_osb_composite_vibration",
    formula_version: "2026-06-02.6",
    status: "ok",
    result: {
      overall_status: "PASS",
      composite_deflection_mm: 1.0793148880105403,
      base_deflection_mm: 1.2412121212121212,
      reduction_percent: 13.043478260869556,
      warning_codes: ["NARROW_OSB_SCOPE"],
    },
    assumptions: ["Point-load vibration helper only."],
    source_refs: ["Source script composite_osb_analysis.py."],
  }, "en", new Date("2026-06-02T05:10:00.000Z"));

  assert.equal(report.title, "Calculation record");
  assert.deepEqual(report.details, [
    { label: "Generated", value: "2026-06-02T05:10:00.000Z" },
    { label: "Calculator", value: "ec5_osb_composite_vibration" },
    { label: "Status", value: "OK" },
    { label: "Formula version", value: "2026-06-02.6" },
  ]);
  assert.deepEqual(report.summaryItems, [
    { label: "Status", value: "PASS" },
    { label: "Composite deflection", value: "1.079 mm" },
    { label: "Without OSB", value: "1.241 mm" },
    { label: "Reduction", value: "13.043 %" },
    { label: "Warnings", value: "NARROW_OSB_SCOPE" },
  ]);
  assert.deepEqual(report.warnings, ["NARROW_OSB_SCOPE"]);
  assert.deepEqual(report.assumptions, ["Point-load vibration helper only."]);
  assert.deepEqual(report.sourceRefs, ["Source script composite_osb_analysis.py."]);
  assert.deepEqual(report.sections, [
    {
      heading: "Deflection",
      items: [
        { label: "Without OSB", value: "1.241 mm" },
        { label: "With OSB", value: "1.079 mm" },
        { label: "Reduction", value: "13.043 %" },
      ],
    },
  ]);
});

test("EC2 report model includes curvature summary fields and a strain section", () => {
  const report = buildReportModel({
    calculator_id: "ec2_rectangular_section_capacity",
    formula_version: "ea-suys-structural-formulas-2026-06-11.36",
    status: "ok",
    result: {
      overall_status: "PASS",
      section_width_mm: 1050,
      section_height_mm: 500,
      concrete_cover_bottom_mm: 76,
      concrete_cover_top_mm: 76,
      axial_force_uls_kn: 0,
      applied_moment_knm: 180,
      uls_capacity_knm: 557.97311,
      sls_characteristic_capacity_knm: 536.870912,
      sls_frequent_capacity_knm: 310.988145,
      governing_capacity_case: "sls_frequent",
      governing_capacity_knm: 310.988145,
      ultimate_utilization: 0.322596,
      sls_characteristic_utilization: 0.335276,
      sls_frequent_utilization: 0.5788,
      max_utilization: 0.5788,
      governing_curvature_per_m: 0.003082,
      governing_curvature_abs_per_m: 0.003082,
      ultimate_curvature_per_m: 0.031191,
      ultimate_curvature_abs_per_m: 0.031191,
      sls_characteristic_curvature_per_m: 0.005977,
      sls_characteristic_curvature_abs_per_m: 0.005977,
      sls_frequent_curvature_per_m: 0.003082,
      sls_frequent_curvature_abs_per_m: 0.003082,
      warning_codes: ["SLS_FORCE_COMPATIBILITY_OUT_OF_RANGE"],
    },
    assumptions: ["Rectangular EC2 section helper."],
    source_refs: ["/home/user/scripts/ConcreteSection/capestim.hpp"],
  }, "en", new Date("2026-06-11T21:30:00.000Z"));

  assert.deepEqual(report.summaryItems.slice(0, 8), [
    { label: "Status", value: "PASS" },
    { label: "Governing capacity", value: "311 kNm" },
    { label: "ULS capacity", value: "558 kNm" },
    { label: "SLS characteristic", value: "536.9 kNm" },
    { label: "SLS frequent", value: "311 kNm" },
    { label: "Max utilization", value: "0.579" },
    { label: "Governing kappa", value: "0.003 1/m" },
    { label: "|kappa|", value: "0.003 1/m" },
  ]);
  assert.ok(report.sections.some((section) => section.heading === "Strain and curvature"));
  const strainSection = report.sections.find((section) => section.heading === "Strain and curvature");
  assert.deepEqual(strainSection.items, [
    { label: "ULS kappa", value: "0.031 1/m" },
    { label: "ULS |kappa|", value: "0.031 1/m" },
    { label: "SLS characteristic kappa", value: "0.006 1/m" },
    { label: "SLS characteristic |kappa|", value: "0.006 1/m" },
    { label: "SLS frequent kappa", value: "0.003 1/m" },
    { label: "SLS frequent |kappa|", value: "0.003 1/m" },
  ]);
});

test("all published calculators have calculator-specific report sections", async () => {
  const appTs = await readFile(new URL("../app.ts", import.meta.url), "utf8");
  const reportBlock = extractBlock(appTs, "const REPORT_SECTION_FIELDS = {", "const STORAGE_KEY = ");
  const reportKeys = extractArrayKeys(reportBlock);
  assert.deepEqual(Object.keys(TOOL_CATALOG).filter((calculatorId) => !reportKeys.includes(calculatorId)), []);
});

test("ec3 steel report model exposes calculator-specific detail sections", () => {
  const report = buildReportModel({
    calculator_id: "ec3_steel_section_check",
    formula_version: "ea-suys-structural-formulas-2026-06-02.18",
    status: "ok",
    result: {
      overall_status: "PASS",
      profile_name: "IPE 240",
      steel_grade: "S355",
      section_class: 1,
      flange_class: 1,
      web_class: 1,
      critical_check: "Deflection",
      max_utilization: 0.955868,
      resistances: {
        n_rd_kn: 1388.05,
        m_y_rd_knm: 130.143,
        m_z_rd_knm: 26.2345,
        vz_rd_kn: 392.038038,
        vy_rd_kn: 482.064381,
      },
      deflection_check: {
        deflection_mm: 19.117359,
        limit_mm: 20,
        utilization_ratio: 0.955868,
      },
      warning_codes: [],
    },
    assumptions: ["Explicit I-section scope only."],
    source_refs: ["Source scripts verification.py and eurocode.py."],
  }, "en", new Date("2026-06-02T19:25:00.000Z"));

  assert.deepEqual(report.sections.map((section) => section.heading), [
    "Section and classification",
    "Resistances",
    "Checks",
  ]);
  assert.deepEqual(report.sections[0].items, [
    { label: "Profile", value: "IPE 240" },
    { label: "Steel grade", value: "S355" },
    { label: "Section class", value: "1" },
    { label: "Flange class", value: "1" },
    { label: "Web class", value: "1" },
  ]);
  assert.deepEqual(report.sections[2].items.slice(0, 3), [
    { label: "Critical check", value: "Deflection" },
    { label: "Max utilization", value: "0.956" },
    { label: "Deflection", value: "19.117 mm" },
  ]);
});

test("timber member report model exposes calculator-specific detail sections", () => {
  const report = buildReportModel({
    calculator_id: "ec5_timber_member_uls_6_component",
    formula_version: "ea-suys-structural-formulas-2026-06-02.30",
    status: "ok",
    result: {
      overall_status: "PASS",
      b_mm: 120,
      h_mm: 360,
      l_ef_mm: 5000,
      wood_grade: "GL24h",
      k_mod: 0.8,
      f_m_d_mpa: 15.36,
      f_c_0_d_mpa: 17.28,
      f_v_d_mpa: 2.24,
      n_ed_kn: 20,
      vy_ed_kn: 10,
      vz_ed_kn: 2,
      mt_ed_knm: 1,
      my_ed_knm: 18,
      mz_ed_knm: 2,
      lateral_restraint_type: "discrete",
      load_position: "centroid",
      k_crit: 1,
      kc_y: 1,
      kc_z: 1,
      lambda_rel_m: 0.6859511805128977,
      max_utilization: 0.5952811535493826,
      critical_check: "Tension Bending",
      uc_biaxial_bending: 0.483,
      uc_tension_bending: 0.5952811535493826,
      uc_compression_bending: 0,
      uc_shear_torsion: 0.032,
      warning_codes: ["DISCRETE_LATERAL_RESTRAINT", "ROLLING_SHEAR_CHECK_INCLUDED"],
    },
    assumptions: ["Six-component ULS helper only."],
    source_refs: ["Source script main_beam_analyzer.py."],
  }, "en", new Date("2026-06-02T18:00:00.000Z"));

  assert.deepEqual(report.sections.map((section) => section.heading), [
    "Geometry and material",
    "Applied forces",
    "Stability and utilization",
  ]);
  assert.deepEqual(report.sections[0].items.slice(0, 4), [
    { label: "Width b", value: "120 mm" },
    { label: "Height h", value: "360 mm" },
    { label: "Effective length", value: "5000 mm" },
    { label: "Wood grade", value: "GL24h" },
  ]);
  assert.deepEqual(report.sections[2].items.slice(0, 4), [
    { label: "kcrit", value: "1" },
    { label: "kc,y", value: "1" },
    { label: "kc,z", value: "1" },
    { label: "lambda rel,m", value: "0.686" },
  ]);
});

test("timber report helpers include detailed sections in standalone HTML output", () => {
  const response = {
    calculator_id: "ec5_timber_beam_check",
    formula_version: "ea-suys-structural-formulas-2026-06-02.30",
    result: {
      overall_status: "PASS",
      span_m: 3.6,
      spacing_m: 0.6,
      b_mm: 75,
      h_mm: 225,
      wood_grade: "C24",
      q_permanent_kn_m2: 1,
      q_variable_kn_m2: 2,
      self_weight_kn_m: 0.123,
      q_uls_kn_m: 2.5,
      uc_bending: 0.466,
      uc_shear: 0.175,
      w_inst_mm: 5.189,
      limit_inst_mm: 12,
      w_fin_mm: 7.463,
      limit_fin_mm: 14.4,
      w_1kn_mm: 1.241,
      f1_hz: 12.983,
      governing_criteria: ["All criteria OK"],
      warning_codes: [],
    },
    assumptions: ["Beam check helper only."],
    source_refs: ["Source script spacing_optimizer.py."],
    status: "ok",
  };

  const html = buildReportHtml(response, "en", new Date("2026-06-02T18:05:00.000Z"));
  assert.match(html, /Geometry and loads/);
  assert.match(html, /Checks/);
  assert.match(html, /Self weight/);
  assert.match(html, /1 kN deflection/);
  assert.match(html, /All criteria OK/);
});

test("beam support-fixity report helpers include bracket sections in standalone HTML output", () => {
  const response = {
    calculator_id: "beam_support_fixity_bracketing",
    formula_version: "ea-suys-structural-formulas-2026-06-02.31",
    result: {
      length_m: 3.2,
      e_modulus_gpa: 11,
      inertia_m4: 0.000072,
      distributed_load_count: 2,
      point_load_count: 2,
      fixed_case: {
        reactions: [{ ry_kn: -27.013832 }, { ry_kn: -22.086168 }],
        max_shear_kn: { absolute_value: 27.013832 },
        max_moment_knm: { signed_value: 19.734263 },
        max_deflection_mm: { absolute_value: 11.965417 },
      },
      pinned_case: {
        reactions: [{ ry_kn: -20.846602 }, { ry_kn: -28.253124 }],
        max_shear_kn: { absolute_value: 28.253124 },
        max_moment_knm: { signed_value: -20.364618 },
        max_deflection_mm: { absolute_value: 27.404596 },
      },
      average_response: {
        max_abs_shear_kn: 25.169646,
        max_abs_moment_knm: 15.832047,
        max_abs_deflection_mm: 19.540241,
      },
      warning_codes: ["AVERAGE_RESPONSE_IS_HEURISTIC"],
    },
    assumptions: ["Bracket helper only."],
    source_refs: ["Source script example_wrappers.py."],
    status: "ok",
  };

  const html = buildReportHtml(response, "en", new Date("2026-06-02T18:25:00.000Z"));
  assert.match(html, /Model and loads/);
  assert.match(html, /Fixed-left case/);
  assert.match(html, /Pinned-left case/);
  assert.match(html, /Average bracket response/);
  assert.match(html, /Distributed loads/);
});

test("beam continuous strip report helpers include strip sections in standalone HTML output", () => {
  const response = {
    calculator_id: "beam_continuous_strip",
    formula_version: "ea-suys-structural-formulas-2026-06-02.32",
    result: {
      span_lengths_m: [4.64, 2.18, 4.64],
      total_length_m: 11.46,
      uniform_load_kn_per_m: -4.48,
      response: {
        reactions: [
          { ry_kn: 8.711306 },
          { ry_kn: 16.959094 },
          { ry_kn: 16.959094 },
          { ry_kn: 8.711306 },
        ],
        max_shear_kn: { signed_value: 11.953366 },
        max_moment_knm: { signed_value: 8.469483 },
        max_deflection_mm: { signed_value: -1.796414 },
      },
      warning_codes: ["FOUR_SUPPORT_PATTERN_ONLY"],
    },
    assumptions: ["Continuous strip helper only."],
    source_refs: ["Source script example_wrappers.py."],
    status: "ok",
  };

  const html = buildReportHtml(response, "en", new Date("2026-06-02T18:55:00.000Z"));
  assert.match(html, /Model and load/);
  assert.match(html, /Reactions/);
  assert.match(html, /Governing response/);
  assert.match(html, /Uniform line load/);
});

test("beam spring calibration report helpers include calibration sections in standalone HTML output", () => {
  const response = {
    calculator_id: "beam_spring_calibration",
    formula_version: "ea-suys-structural-formulas-2026-06-02.33",
    result: {
      span_m: 11.742,
      spring_position_m: 5.871,
      uniform_load_kn_per_m: 28.775025,
      target_moment_knm: 119.05,
      tolerance_knm: 0.1,
      calibration: {
        calibrated_stiffness_n_per_m: 30518578.094482,
        measured_value: 119.096041,
        iterations: [
          { spring_stiffness_n_per_m: 500000000500, error: 4.929203 },
        ],
      },
      response: {
        reactions: [
          { ry_kn: -64.183716 },
          { ry_kn: -209.509131 },
          { ry_kn: -64.18361 },
        ],
        max_shear_kn: { signed_value: 104.754566 },
        max_moment_knm: { signed_value: 119.096041 },
        max_deflection_mm: { signed_value: 26.859422 },
      },
      warning_codes: ["BISECTION_CALIBRATION"],
    },
    assumptions: ["Spring-calibration helper only."],
    source_refs: ["Source script example_wrappers.py."],
    status: "ok",
  };

  const html = buildReportHtml(response, "en", new Date("2026-06-02T19:15:00.000Z"));
  assert.match(html, /Model and load/);
  assert.match(html, /Calibration/);
  assert.match(html, /Spring stiffness/);
  assert.match(html, /Spring reaction/);
  assert.match(html, /Governing response/);
});

test("masonry contact pressure report helpers include detailed sections in standalone HTML output", () => {
  const response = {
    calculator_id: "ec6_masonry_contact_pressure",
    formula_version: "ea-suys-structural-formulas-2026-06-02.15",
    result: {
      overall_status: "FAIL",
      beam_id: "B4.4",
      profile_name: "HE 240 B",
      beam_width_mm: 240,
      beam_width_source: "profile_estimate",
      n_ed_kn: 131.26,
      support_length_mm: 140,
      contact_area_mm2: 33600,
      sigma_d_mpa: 3.906548,
      f_rdc_mpa: 3,
      required_length_mm: 182.305556,
      utilization_ratio: 1.302183,
      warning_codes: ["PROFILE_WIDTH_ESTIMATED", "CONTACT_PRESSURE_FAILED"],
    },
    assumptions: ["Profile width may be estimated from the profile label."],
    source_refs: ["Source script masonry_contact_pressure_verification.py."],
    status: "ok",
  };

  const html = buildReportHtml(response, "en", new Date("2026-06-02T20:00:00.000Z"));
  assert.match(html, /Beam and bearing/);
  assert.match(html, /Pressure check/);
  assert.match(html, /Beam width/);
  assert.match(html, /Required length/);
  assert.match(html, /PROFILE_WIDTH_ESTIMATED/);
});

test("steel-timber screw report model exposes calculator-specific detail sections", () => {
  const report = buildReportModel({
    calculator_id: "ec5_steel_timber_screw_connection",
    formula_version: "ea-suys-structural-formulas-2026-06-02.2",
    status: "ok",
    result: {
      overall_status: "FAIL",
      config_type: "central",
      k_mod: 0.5,
      k_90: 1.02,
      f_h_k_mpa: 36.98039215686275,
      f_v_rk_per_screw_n: 17165.847873212722,
      governing_mode: "Mode h (Hinge in steel)",
      r_d_kn: 13.204498364009785,
      f_d_kn: 80,
      utilization_ratio: 6.058541399652728,
      strength_check_passed: false,
      geometry_check_passed: false,
      input_summary: {
        t_timber_1_mm: 50,
        t_timber_2_mm: 50,
        t_plate_mm: 6,
        n: 2,
        d_mm: 8,
      },
      warning_codes: ["STRENGTH_CHECK_FAILED", "GEOMETRY_CHECK_FAILED"],
    },
    assumptions: ["Central steel-plate screw helper only."],
    source_refs: ["Source script steel_timber_connection_single.py."],
  }, "en", new Date("2026-06-02T20:05:00.000Z"));

  assert.deepEqual(report.sections.map((section) => section.heading), [
    "Configuration",
    "Material and resistance",
    "Verification",
  ]);
  assert.deepEqual(report.sections[0].items.slice(0, 4), [
    { label: "Configuration type", value: "central" },
    { label: "Timber thickness 1", value: "50 mm" },
    { label: "Timber thickness 2", value: "50 mm" },
    { label: "Plate thickness", value: "6 mm" },
  ]);
  assert.deepEqual(report.sections[2].items, [
    { label: "Fd", value: "80 kN" },
    { label: "Utilization", value: "6.059" },
    { label: "Strength check", value: "FAIL" },
    { label: "Geometry check", value: "FAIL" },
  ]);
});

test("ec3 bolted moment report helpers include detailed sections in standalone HTML output", () => {
  const response = {
    calculator_id: "ec3_bolted_moment_connection",
    formula_version: "ea-suys-structural-formulas-2026-06-02.10",
    result: {
      overall_status: "PASS",
      connection_type: "single_sided",
      column_profile: "HEB400",
      beam_profile: "IPE600",
      bolt_class: "10.9",
      bolt_row_count: 3,
      center_of_compression_mm: 186.5,
      applied_moment_knm: 500,
      applied_shear_kn: 200,
      sj_ini_knm_per_rad: 110909.634316,
      mj_rd_knm: 816.149139,
      overall_utilization: 0.966855,
      critical_component: "Column web panel shear",
      utilization_percent: 96.7,
      geometry_warning_count: 0,
      warning_codes: [],
    },
    assumptions: ["Component-method helper only."],
    source_refs: ["Source script eurocode_bolt_moment.py."],
    status: "ok",
  };

  const html = buildReportHtml(response, "en", new Date("2026-06-02T19:40:00.000Z"));
  assert.match(html, /Members and bolts/);
  assert.match(html, /Loading and resistance/);
  assert.match(html, /Column profile/);
  assert.match(html, /Applied moment/);
  assert.match(html, /Critical component/);
});

test("withdrawn and under-review tools carry localized notices, badges and a report notice", () => {
  // EC6 lateral wall, EC6 beam bearing and EC5 fire returned on 2026-10-18, and the EC3 moment and splice joints on
  // 2026-10-19 after their EN 1993-1-8 fix; the mirror is empty and the API's availability object drives any notice.
  assert.deepEqual(Object.keys(TOOL_AVAILABILITY), []);
  for (const toolId of [
    "ec3_bolted_moment_connection",
    "ec3_splice_moment_connection",
    "ec5_timber_beam_fire_check",
    "ec6_beam_bearing",
    "ec6_lateral_wall_resistance",
  ]) {
    assert.equal(buildAvailabilityNotice(toolId, "nl"), null, toolId);
    assert.equal(buildToolContextModel(toolId, "en").availability, null, toolId);
  }
  assert.equal(buildAvailabilityNotice("ec1_roof_loads", "nl"), null);
  assert.equal(buildToolContextModel("ec1_roof_loads", "en").availability, null);

  const overview = buildToolOverviewHtml("", "nl");
  assert.doesNotMatch(overview, /tool-availability-badge/);
  const underReviewFromApi = buildAvailabilityNotice("ec3_bolted_moment_connection", "nl", { state: "under_review", since: "2026-10-20", message: { nl: "Indicatief - in herziening: x", en: "y", fr: "z" } });
  assert.equal(underReviewFromApi.status, "Indicatief rekenrecord - in herziening.");
  const withdrawnFromApi = buildAvailabilityNotice("ec6_lateral_wall_resistance", "fr", { state: "withdrawn", since: "2026-10-20", message: { nl: "x", en: "y", fr: "Notice API pour un retrait ulterieur" } });
  assert.equal(withdrawnFromApi.status, "Temporairement retiré.");

  // The API's availability object wins over the local mirror (e.g. a route flagged later in the API only).
  const fromApi = buildAvailabilityNotice("ec1_roof_loads", "en", {
    state: "withdrawn",
    since: "2026-10-20",
    message: { nl: "x", en: "API notice text for a later withdrawal", fr: "y" },
  });
  assert.equal(fromApi.state, "withdrawn");
  assert.equal(fromApi.message, "API notice text for a later withdrawal");
  assert.match(
    buildReportHtml({ calculator_id: "ec1_roof_loads", status: "pass", result: {}, availability: { state: "under_review" } }, "en"),
    /class="availability-notice">Indicative - under review/
  );

  const reviewed = buildReportHtml({ calculator_id: "ec3_splice_moment_connection", status: "pass", result: {}, availability: { state: "under_review" } }, "nl");
  assert.match(reviewed, /class="availability-notice">Indicatief - in herziening/);
  const normal = buildReportHtml({ calculator_id: "ec1_roof_loads", status: "pass", result: {} }, "nl");
  assert.doesNotMatch(normal, /availability-notice">/);
});

test("withdrawn tools cannot be calculated from the browser and the nav accepts badge clicks", async () => {
  const appJs = await readFile(new URL("../app.js", import.meta.url), "utf8");
  const html = await readFile(new URL("../index.html", import.meta.url), "utf8");
  // The withdrawn state comes from the same lookup as the notices: response, then /schema, then the mirror.
  assert.match(appJs, /const availability = buildAvailabilityNotice\(state\.toolId, state\.lang\);/);
  assert.match(appJs, /calculateButton\.disabled = availability\?\.state === "withdrawn";/);
  assert.match(appJs, /if \(buildAvailabilityNotice\(state\.toolId, state\.lang\)\?\.state === "withdrawn"\)\s*return;/);
  assert.doesNotMatch(appJs, /TOOL_AVAILABILITY\[state\.toolId\]/);
  assert.match(appJs, /if \(state\.toolId !== submittedToolId\)\s*return;/);
  assert.match(appJs, /closest\?\.\("\[data-tool-id\]"\)/);
  assert.match(html, /<script type="module" src="app\.js\?v=\d{8}"><\/script>/);
});

// A trimmed copy of the API's /schema route metadata (R12 evidence levels, availability object).
const SAMPLE_EVIDENCE_LABELS = {
  E0: {
    nl: "Enkel formulecontrole: regressietests uit het bronscript, nog geen onafhankelijk referentiegeval",
    en: "Formula-checked only: regression tests from the source script, no independent reference case yet",
    fr: "Contrôle des formules uniquement : tests de régression issus du script source, pas encore de cas de référence indépendant",
  },
  E1: {
    nl: "Gecontroleerd met onafhankelijke handberekeningen",
    en: "Checked against independent hand calculations",
    fr: "Vérifié par des calculs manuels indépendants",
  },
  E2: {
    nl: "Gecontroleerd met een gepubliceerd rekenvoorbeeld",
    en: "Checked against a published worked example",
    fr: "Vérifié sur un exemple de calcul publié",
  },
};

function sampleEvidence(level) {
  return { level, label: SAMPLE_EVIDENCE_LABELS[level], anb_reviewed: false, basis: "sample" };
}

const SAMPLE_SCHEMA = {
  schemas: {
    "/calculate/ec1/roof-loads": { calculator_id: "ec1_roof_loads", evidence: sampleEvidence("E0") },
    "/calculate/ec6/beam-bearing": { calculator_id: "ec6_beam_bearing", evidence: sampleEvidence("E1") },
    "/calculate/ec5/timber-beam-fire-check": { calculator_id: "ec5_timber_beam_fire_check", evidence: sampleEvidence("E2") },
    "/calculate/ec3/double-sided-web-connection": {
      calculator_id: "ec3_double_sided_web_connection",
      evidence: sampleEvidence("E0"),
      availability: {
        state: "under_review",
        since: "2026-10-20",
        message: {
          nl: "Indicatief - in herziening: API-melding voor deze route.",
          en: "Indicative - under review: API notice for this route.",
          fr: "Indicatif - en révision : notice API pour cette route.",
        },
      },
    },
    // An older API entry without the evidence field.
    "/calculate/ec6/masonry-strength": { calculator_id: "ec6_masonry_strength" },
  },
};

function toolButtonHtml(html, toolId) {
  const match = html.match(new RegExp(`<button[^>]*data-tool-id="${toolId}"[^>]*>([\\s\\S]*?)</button>`));
  assert.ok(match, `missing button for ${toolId}`);
  return match[1];
}

test("evidence badges render the API-served level and label per calculator", async () => {
  assert.equal(schemaEntryForTool("ec6_beam_bearing", SAMPLE_SCHEMA).calculator_id, "ec6_beam_bearing");
  assert.deepEqual(buildEvidenceBadge("ec6_beam_bearing", "nl", SAMPLE_SCHEMA), {
    level: "E1",
    label: "Gecontroleerd met onafhankelijke handberekeningen",
    levelClass: "is-e1",
  });
  assert.equal(buildEvidenceBadge("ec5_timber_beam_fire_check", "fr", SAMPLE_SCHEMA).label, "Vérifié sur un exemple de calcul publié");

  for (const render of [
    (lang) => buildToolOverviewHtml("", lang, "", SAMPLE_SCHEMA),
    (lang) => buildToolTabsHtml("ec1_roof_loads", "", lang, SAMPLE_SCHEMA),
  ]) {
    const html = render("nl");
    const levels = [...html.matchAll(/class="evidence-badge is-e\d" data-evidence-level="(E\d)"/g)].map((match) => match[1]);
    assert.deepEqual(levels.sort(), ["E0", "E0", "E1", "E2"]);
    assert.match(toolButtonHtml(html, "ec1_roof_loads"), /data-evidence-level="E0" title="Controleniveau E0: Enkel formulecontrole: regressietests/);
    assert.match(toolButtonHtml(html, "ec6_beam_bearing"), /<span class="visually-hidden">Controleniveau <\/span>E1<\/span>/);
    assert.match(toolButtonHtml(html, "ec5_timber_beam_fire_check"), /data-evidence-level="E2" title="Controleniveau E2: Gecontroleerd met een gepubliceerd rekenvoorbeeld"/);
    // A route without the field and a route the sample omits show no badge.
    assert.doesNotMatch(toolButtonHtml(html, "ec6_masonry_strength"), /evidence-badge/);
    assert.doesNotMatch(toolButtonHtml(html, "ec3_fillet_weld"), /evidence-badge/);
    assert.match(render("en"), /title="Evidence level E1: Checked against independent hand calculations"/);
    assert.match(render("fr"), /title="Niveau de vérification E2: Vérifié sur un exemple de calcul publié"/);
  }

  const summary = buildEvidenceSummaryHtml("ec6_beam_bearing", "en", SAMPLE_SCHEMA);
  assert.match(summary, /<a class="evidence-badge is-e1" href="#tool-checks" data-evidence-link[^>]*>Evidence level E1<\/a>/);
  assert.match(summary, /<span class="evidence-label">Checked against independent hand calculations<\/span>/);
  assert.match(summary, /<a class="evidence-link" href="#tool-checks" data-evidence-link>How these tools are checked<\/a>/);
  assert.match(buildEvidenceSummaryHtml("ec1_roof_loads", "nl", SAMPLE_SCHEMA), />Controleniveau E0<\/a><span class="evidence-label">Enkel formulecontrole/);

  // The downloadable record carries the level as well.
  const report = buildReportModel({ calculator_id: "ec5_timber_beam_fire_check", status: "pass", result: {} }, "en", new Date("2026-10-20T10:00:00.000Z"), SAMPLE_SCHEMA);
  assert.deepEqual(report.details.at(-1), { label: "Evidence level", value: "E2 - Checked against a published worked example" });

  // Levels are never assigned per route in this frontend; they come from /schema only.
  const appTs = await readFile(new URL("../app.ts", import.meta.url), "utf8");
  assert.doesNotMatch(appTs, /level:\s*"E\d"/);
  assert.doesNotMatch(appTs, /evidence:\s*\{/);
});

test("evidence badges fall back gracefully without the API field and escape API text", () => {
  // No /schema (not loaded yet, or unreachable) and an older /schema without the evidence field.
  for (const schema of [null, {}, { schemas: {} }, SAMPLE_SCHEMA]) {
    assert.equal(buildEvidenceBadge("ec6_masonry_strength", "nl", schema), null);
    assert.equal(buildEvidenceChipHtml("ec6_masonry_strength", "nl", schema), "");
    const summary = buildEvidenceSummaryHtml("ec6_masonry_strength", "nl", schema);
    assert.doesNotMatch(summary, /evidence-badge/);
    assert.match(summary, /class="evidence-summary is-unknown"><a class="evidence-link" href="#tool-checks" data-evidence-link>Hoe deze tools gecontroleerd zijn<\/a>/);
  }
  const overview = buildToolOverviewHtml("", "en", "", null);
  assert.doesNotMatch(overview, /evidence-badge/);
  assert.match(overview, /<a class="evidence-link" href="#tool-checks" data-evidence-link>Evidence levels E0-E2: how these tools are checked<\/a>/);
  assert.doesNotMatch(buildToolTabsHtml("ec1_roof_loads", "", "en", null), /evidence-badge/);
  assert.equal(buildReportModel({ calculator_id: "ec1_roof_loads", status: "pass", result: {} }, "en", new Date(), null).details.length, 4);

  // Malformed levels are ignored; a missing language falls back to English; API text is escaped.
  const odd = {
    schemas: {
      "/calculate/ec1/roof-loads": { evidence: { level: "<b>E9</b>", label: { en: "x" } } },
      "/calculate/ec6/beam-bearing": { evidence: { level: "E1", label: { en: "Checked <b>by hand</b> & \"twice\"" } } },
      "/calculate/ec5/timber-beam-fire-check": { evidence: { level: "E2" } },
    },
  };
  assert.equal(buildEvidenceBadge("ec1_roof_loads", "en", odd), null);
  assert.equal(buildEvidenceBadge("ec6_beam_bearing", "fr", odd).label, "Checked <b>by hand</b> & \"twice\"");
  assert.match(buildEvidenceChipHtml("ec6_beam_bearing", "fr", odd), /title="Niveau de vérification E1: Checked &lt;b&gt;by hand&lt;\/b&gt; &amp; &quot;twice&quot;"/);
  assert.doesNotMatch(buildEvidenceSummaryHtml("ec6_beam_bearing", "en", odd), /<b>/);
  assert.match(buildEvidenceChipHtml("ec5_timber_beam_fire_check", "en", odd), /title="Evidence level E2"/);
  assert.doesNotMatch(buildEvidenceSummaryHtml("ec5_timber_beam_fire_check", "en", odd), /evidence-label/);
});

test("a route flagged in the API schema shows its availability state without a per-route frontend change", () => {
  const routeId = "ec3_double_sided_web_connection";
  for (const html of [buildToolOverviewHtml("", "nl", "", SAMPLE_SCHEMA), buildToolTabsHtml(routeId, "", "nl", SAMPLE_SCHEMA)]) {
    assert.equal([...html.matchAll(/tool-availability-badge/g)].length, 1);
    assert.match(toolButtonHtml(html, routeId), /<span class="tool-availability-badge is-under_review">in herziening<\/span>/);
  }
  assert.match(buildToolOverviewHtml("", "en", "", SAMPLE_SCHEMA), /tool-availability-badge is-under_review">under review</);
  assert.match(buildToolOverviewHtml("", "fr", "", SAMPLE_SCHEMA), /tool-availability-badge is-under_review">en révision</);

  const notice = buildAvailabilityNotice(routeId, "nl", null, SAMPLE_SCHEMA);
  assert.deepEqual(notice, {
    state: "under_review",
    since: "2026-10-20",
    badge: "in herziening",
    status: "Indicatief rekenrecord - in herziening.",
    message: "Indicatief - in herziening: API-melding voor deze route.",
  });
  assert.deepEqual(buildToolContextModel(routeId, "nl", SAMPLE_SCHEMA).availability, notice);
  assert.equal(buildToolContextModel(routeId, "nl", null).availability, null);
  // Before /schema has loaded (as in these tests) the record has no notice unless the response carries one.
  assert.doesNotMatch(buildReportHtml({ calculator_id: routeId, status: "pass", result: {} }, "nl"), /availability-notice">/);
  assert.equal(
    buildReportModel({ calculator_id: routeId, status: "pass", result: {} }, "nl", new Date(), SAMPLE_SCHEMA).availability.message,
    "Indicatief - in herziening: API-melding voor deze route."
  );
  // A calculation response's own availability object stays the strongest source.
  assert.equal(buildAvailabilityNotice(routeId, "en", { state: "withdrawn", message: { en: "Withdrawn now." } }, SAMPLE_SCHEMA).state, "withdrawn");

  // Any route: flag each catalog endpoint in turn and check that exactly that calculator carries the badge.
  for (const [toolId, tool] of Object.entries(TOOL_CATALOG)) {
    for (const state of ["under_review", "withdrawn"]) {
      const schema = { schemas: { [tool.endpoint]: { availability: { state, since: "2026-10-20", message: {} } } } };
      const html = buildToolOverviewHtml("", "nl", "", schema);
      const flagged = [...html.matchAll(/data-tool-id="([^"]+)"[^>]*>(?:(?!<\/button>)[\s\S])*tool-availability-badge is-([a-z_]+)/g)]
        .map((match) => `${match[1]}:${match[2]}`);
      assert.deepEqual(flagged, [`${toolId}:${state}`], `${toolId} ${state}`);
      assert.equal(buildAvailabilityNotice(toolId, "nl", null, schema).state, state);
    }
  }
  // Unknown states in the API data are ignored rather than shown.
  assert.equal(buildAvailabilityNotice(routeId, "nl", null, { schemas: { [TOOL_CATALOG[routeId].endpoint]: { availability: { state: "paused" } } } }), null);
});

test("the evidence explainer is localized, linked from the badges and names no solver", async () => {
  const html = await readFile(new URL("../index.html", import.meta.url), "utf8");
  const ids = new Set([...html.matchAll(/\sid="([^"]+)"/g)].map((match) => match[1]));
  assert.equal(EVIDENCE_SECTION_ID, "tool-checks");
  assert.match(html, /<section class="section evidence-explainer" id="tool-checks" aria-labelledby="tool-checks-title" data-tool-checks>/);
  assert.match(html, /<h2 data-result-heading>Result<\/h2>\s*<div class="result-evidence" data-result-evidence><\/div>/);

  const expectations = {
    nl: [/Hoe deze tools gecontroleerd zijn/, /codetests/, /onafhankelijke handberekeningen/, /gepubliceerd rekenvoorbeeld/, /gekwalificeerde ingenieurs/, /geen vrijgave van een ontwerp/, /ANB/, /verplichte invoer/],
    en: [/How these tools are checked/, /automated code tests/, /independent hand calculations/, /published worked example/, /qualified engineers/, /not a design release/, /ANB/, /required input/],
    fr: [/Comment ces outils sont vérifiés/, /tests de code automatisés/, /calculs manuels indépendants/, /exemple de calcul publié/, /ingénieurs qualifiés/, /validation de conception/, /ANB/, /donnée d'entrée obligatoire/],
  };
  const solverNames = /code[\s_-]?aster|salome|calculix|abaqus|ansys|plaxis|sofistik|opensees|mfront|\bsolver\b/i;
  for (const [lang, patterns] of Object.entries(expectations)) {
    const explainer = buildEvidenceExplainerHtml(lang);
    for (const pattern of patterns) assert.match(explainer, pattern, `${lang} ${pattern}`);
    for (const level of ["E0", "E1", "E2"]) {
      assert.match(explainer, new RegExp(`<span class="evidence-badge is-${level.toLowerCase()}">${level}</span>`));
    }
    assert.match(explainer, /<h2 id="tool-checks-title">/);
    assert.doesNotMatch(explainer, solverNames);

    // Every in-page link from the badges, the legend and the explainer resolves to an id on the page.
    const linked = [
      explainer,
      buildEvidenceSummaryHtml("ec6_beam_bearing", lang, SAMPLE_SCHEMA),
      buildEvidenceSummaryHtml("ec6_masonry_strength", lang, null),
      buildToolOverviewHtml("", lang, "", SAMPLE_SCHEMA),
    ].join("");
    const targets = [...linked.matchAll(/href="#([^"]*)"/g)].map((match) => match[1]);
    assert.ok(targets.includes("tool-checks"));
    for (const target of targets) assert.ok(ids.has(target), `${lang}: #${target} has no target`);
  }
  assert.doesNotMatch(JSON.stringify(EVIDENCE_TEXT), solverNames);
  assert.doesNotMatch(html, solverNames);
  const appTs = await readFile(new URL("../app.ts", import.meta.url), "utf8");
  assert.doesNotMatch(appTs, solverNames);

  // /schema arriving refreshes the lists, notices and badges without resetting the input.
  const appJs = await readFile(new URL("../app.js", import.meta.url), "utf8");
  assert.match(appJs, /loadSchemaMetadata\(\)\.then\(\(\) => \{[\s\S]*?renderToolLists\(\);\s*renderToolMeta\(\);/);
  assert.match(appJs, /resultEvidence\.innerHTML = buildEvidenceSummaryHtml\(state\.toolId, state\.lang\)/);
  assert.match(appJs, /toolChecks\.innerHTML = buildEvidenceExplainerHtml\(state\.lang\)/);
});

test("EC3 LTB form: psi goes with linear only, section_type auto is left out (API formula 2026-12-22.5)", () => {
  const base = { "section.section_type": "auto", loading_type: "uniform", psi: "0.5" };
  const uniform = buildPayloadFromFormValues("ec3_lateral_torsional_buckling", base);
  assert.equal("psi" in uniform, false, "psi is refused by the API with uniform");
  assert.equal("section_type" in uniform.section, false, "auto lets the API decide from the profile name");
  const linear = buildPayloadFromFormValues("ec3_lateral_torsional_buckling", { ...base, loading_type: "linear" });
  assert.equal(linear.psi, 0.5);
  const empty = buildPayloadFromFormValues("ec3_lateral_torsional_buckling", { ...base, loading_type: "linear", psi: "" });
  assert.equal("psi" in empty, false, "an empty psi is left out, the API then asks for it");
  const channel = buildPayloadFromFormValues("ec3_lateral_torsional_buckling", { ...base, "section.section_type": "channel" });
  assert.equal(channel.section.section_type, "channel");
  assert.equal(channel.section.h_mm, 240);
});

test("EC3 LTB drawing follows result.section_type: a channel is drawn as a C, otherwise an I", () => {
  const response = (sectionType) => ({
    calculator_id: "ec3_lateral_torsional_buckling",
    input: { profile_name: "UPE 200", section: { h_mm: 200, b_mm: 80 } },
    result: { utilization_ratio: 0.62, chi_lt: 0.71, ...(sectionType ? { section_type: sectionType } : {}) },
  });
  assert.equal(ltbSectionShape(response("channel")), "channel");
  assert.equal(ltbSectionShape(response("i_section")), "i_section");
  assert.equal(ltbSectionShape(response(undefined)), "i_section");
  assert.equal(ltbSectionShape(null), "i_section");

  const channelHtml = buildVisualizationHtml(response("channel"), "en");
  assert.match(channelHtml, /Steel channel section/);
  assert.doesNotMatch(channelHtml, /Steel I-section/);
  // C shape: the web starts at the left edge of both flanges, the flanges point to the right
  const channelSvg = channelHtml.match(/<svg[^>]*Steel channel section[\s\S]*?<\/svg>/)[0];
  const rects = [...channelSvg.matchAll(/<rect x="([\d.]+)" y="[\d.]+" width="([\d.]+)"/g)].slice(1).map((m) => [Number(m[1]), Number(m[2])]);
  assert.equal(rects.length, 3);
  const [topFlange, web, bottomFlange] = rects;
  assert.equal(web[0], topFlange[0]);
  assert.equal(web[0], bottomFlange[0]);
  assert.ok(web[1] < topFlange[1] / 3, "the web is much thinner than the flange width");

  for (const sectionType of ["i_section", undefined]) {
    const html = buildVisualizationHtml(response(sectionType), "en");
    assert.match(html, /Steel I-section/);
    assert.doesNotMatch(html, /Steel channel section/);
  }
});

test("friendly form fields start from the sample, also with a dotted name (section.h_mm)", () => {
  const tool = TOOL_CATALOG.ec3_lateral_torsional_buckling;
  const value = (name) => friendlyFieldValue(tool, tool.form.fields.find((f) => f.name === name));
  assert.equal(value("section.h_mm"), 240);
  assert.equal(value("section.iw_mm6"), 37390000000);
  assert.equal(value("steel_grade"), "S355");
  // every field of every form with a sample value finds it: the request built from the shown values is the sample
  for (const [toolId, t] of Object.entries(TOOL_CATALOG)) {
    if (!t.form) continue;
    const shown = {};
    for (const field of t.form.fields) {
      const v = friendlyFieldValue(t, field);
      if (v !== undefined) shown[field.name] = field.value_type === "boolean" ? v : String(v);
    }
    const payload = buildPayloadFromFormValues(toolId, shown);
    for (const field of t.form.fields) {
      const path = field.path || field.name.split(".");
      const before = path.reduce((o, k) => o?.[k], t.sample);
      const after = path.reduce((o, k) => o?.[k], payload);
      if (before !== undefined && field.omit_if === undefined && !field.only_with) {
        assert.deepEqual(after, before, `${toolId} ${field.name}`);
      }
    }
  }
});

