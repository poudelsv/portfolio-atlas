'use strict';

const resumeVariants = (() => {
  const roles = {
    clinical: 'Preceptor Verification & Clinical Analyst',
    delta: 'Data Analytics Engineer Co-op, Safety, Security & Compliance',
    risk: 'Environmental Health & Safety Risk Data Analyst Co-op',
    vr: 'VR Simulation Software Developer',
    backend: 'Backend Software Developer Co-op',
  };

  // Each role names the corresponding work-history entry and its selected highlights.
  const profiles = {
    general: ['General résumé', 'Data Engineering, Software & Applied AI',
      [['clinical', 0, 2], ['delta', 0, 2], ['backend', 0, 2]],
      ['gas', 'inventory', 'income'],
      'Python, SQL, PostgreSQL, AWS, Power BI, Tableau, TypeScript, REST APIs, scikit-learn'],
    finance: ['Finance', 'Financial Analytics, FP&A & Risk',
      [['delta', 0, 1], ['risk', 2, 3], ['clinical', 2]],
      ['pricing', 'damage', 'gas'],
      'Financial modeling, discounted cash flow (DCF), margin variance, pricing, risk analysis, Excel, SQL, Python, dbt, Power BI'],
    'finance-ai': ['Finance AI', 'Applied AI for Finance & Forecasting',
      [['delta', 0, 1], ['clinical', 1, 2], ['risk', 0]],
      ['pricing-ml', 'gas', 'income'],
      'Predictive modeling, time-series backtesting, gradient boosting, model evaluation, FP&A, Python, scikit-learn, PySpark, Excel'],
    'audit-risk': ['Audit & Risk', 'Audit Analytics, Controls & Compliance',
      [['risk', 3, 4], ['delta', 1, 2], ['clinical', 0, 1]],
      ['damage', 'fleet-db', 'license'],
      'Audit reconciliation, reporting controls, exception analysis, risk reporting, Excel, Power BI, SQL, PostgreSQL, Salesforce'],
    aviation: ['Aviation', 'Airline Safety, TechOps & Analytics',
      [['delta', 0, 1, 2], ['risk', 0, 4]],
      ['aog', 'damage', 'lytx'],
      'Airline operations, fleet telematics, safety analytics, SQL, Python, Salesforce, Palantir Foundry, Tableau'],
    'delta-air-lines': ['Delta Air Lines', 'Airline Safety, Catering & Operational Analytics',
      [['delta', 0, 2, 3], ['risk', 3, 4]],
      ['lytx', 'damage', 'catering'],
      'Fleet telematics, incident reporting, catering safety, vendor audits, Salesforce, Python, SQL, Tableau'],
    'american-airlines': ['American Airlines', 'Airline TechOps, Ground Safety & Analytics',
      [['delta', 0, 1], ['risk', 0, 2, 4]],
      ['aog', 'lytx', 'ramp'],
      'Ground operations, maintenance risk, station reporting, fleet telematics, SQL, Python, AWS Glue, Palantir Foundry'],
    data: ['Data Engineering & Analytics', 'Data Engineering & Analytics',
      [['clinical', 0, 7], ['delta', 0, 1], ['risk', 0, 1]],
      ['license', 'gas', 'inventory'],
      'Python, SQL, PostgreSQL, Airflow, dbt, Great Expectations, AWS Glue, Tableau, Power BI, data modeling'],
    'data-science': ['Data Science', 'Data Science, Forecasting & Model Evaluation',
      [['clinical', 2, 3], ['delta', 0, 1], ['risk', 2]],
      ['gas', 'income', 'diabetes', 'inventory'],
      'Exploratory data analysis, feature engineering, regression, classification, ROC AUC, time-series validation, Python, pandas, scikit-learn'],
    'machine-learning': ['Machine Learning', 'Machine Learning & Predictive Modeling',
      [['clinical', 1, 7], ['delta', 0, 1], ['risk', 0]],
      ['income', 'inventory', 'diabetes', 'gas'],
      'Random forests, regression, classification, forecasting, cross-validation, ROC AUC, Python, pandas, scikit-learn, statsmodels'],
    ai: ['Applied AI', 'Applied AI, Retrieval & Workflow Automation',
      [['clinical', 1, 7], ['delta', 0, 2], ['backend', 0]],
      ['cloud-ai', 'license-ai', 'catering', 'income'],
      'LangChain, pgvector, retrieval-augmented generation, AWS Bedrock, AWS Textract, MCP, Salesforce Agentforce, Python, scikit-learn'],
    software: ['Software Engineering', 'Backend & Full-Stack Software Engineering',
      [['backend', 0, 1, 4], ['clinical', 6, 7], ['vr', 1]],
      ['catalog', 'inventory-api', 'fleet-db'],
      'TypeScript, Node.js, Express, React, C#, .NET, Java, Spring Boot, REST APIs, PostgreSQL, Docker, Postman'],
    healthcare: ['Healthcare', 'Healthcare Data, Clinical Systems & Compliance',
      [['clinical', 0, 1, 2], ['vr', 0, 3], ['backend', 0]],
      ['license', 'inventory', 'diabetes'],
      'Clinical data, license verification, healthcare inventory, Python, SQL, AWS Textract, Power BI, FastAPI, Unity'],
    operations: ['Operations', 'Operations Analytics, Supply Chain & Process Improvement',
      [['delta', 2, 4], ['risk', 2, 4], ['backend', 2]],
      ['damage', 'inventory', 'catering'],
      'Operational reporting, inventory forecasting, vendor performance, case management, Excel, Power BI, Salesforce, SQL'],
    simulation: ['Simulation', 'Simulation, XR & Training Software',
      [['vr', 0, 1, 2, 3], ['delta', 3, 5], ['backend', 1]],
      ['clinical-vr', 'aircraft-animation'],
      'Unity, C#, XR Interaction Toolkit, Meta Quest, ArborXR, 3D training, state transitions, scenario testing'],
  };

  const projects = {
    gas: ['New York Natural Gas Basis Forecast', 'Backtested 1- to 3-day price-spike probability forecasts using historical weather forecasts and storage data. Evaluated Brier error across three held-out winters.'],
    pricing: ['Geospatial Dynamic Pricing & Financial Planning', 'Built a portfolio model for pricing and margin scenarios, evaluated discounted cash flow in Excel, and decomposed variance by price, volume, mix, and cost.'],
    'pricing-ml': ['Geospatial Dynamic Pricing & Financial Planning', 'Compared seasonal, elasticity, and gradient-boosted forecasts for demand and evaluated pricing scenarios with dbt metrics and Excel discounted cash flow.'],
    damage: ['Vendor Damage Cost Forecasting & Audit Reconciliation', 'Reconciled vendor audits and estimated about $9,000 in preventable damage exposure using incident frequency and average loss.'],
    income: ['Adult Census Income Classification (coursework)', 'Compared decision trees and random forests with cross-validated ROC AUC. Tuned hyperparameters and evaluated the selected model on held-out census records.'],
    diabetes: ['Diabetes Progression Regression (coursework)', 'Analyzed feature correlations and compared linear and polynomial regression using held-out root mean squared error.'],
    inventory: ['SupplySmart Inventory Forecasting', 'Built SKU-level reorder forecasting and compared seasonal naive, moving-average, exponential-smoothing, and gradient-boosted methods with rolling test windows.'],
    'inventory-api': ['SupplySmart Healthcare Inventory', 'Co-built a React and .NET inventory platform. Extended the transaction model and used live storage API records to forecast item-level demand.'],
    aog: ['Aircraft-on-Ground Risk Command Center', 'Built a Palantir Foundry prototype joining aircraft, stations, work orders, and parts, with a Workshop risk queue and source-linked AIP Logic handoffs.'],
    lytx: ['Fleet Telematics & Station Risk Profile', 'Joined Lytx telematics, audits, and incident data in PostgreSQL to identify station-level distraction and fatigue patterns.'],
    ramp: ['Airport Ramp Safety Data Pipelines', 'Combined ramp safety datasets using Python, AWS Glue, and PostgreSQL for station-level Tableau reporting.'],
    catering: ['Salesforce Catering Connect', 'Standardized incident intake across teams and prototyped case classification, missing-information checks, and escalation drafts in an Agentforce sandbox.'],
    license: ['PreceptorVerify', 'Ingested clinical license data with Airflow, normalized records with dbt, and built a FastAPI review workflow backed by PostgreSQL and data-quality checks.'],
    'license-ai': ['PreceptorVerify Provider Matching', 'Built a LangChain and pgvector retrieval prototype, tested provider-matching classifiers, and estimated review time with a regression tree.'],
    'cloud-ai': ['Source-Grounded AI & Cloud Automation', 'Built read-only MCP access to approved BigQuery metrics and used AWS Bedrock to draft incident summaries linked to source records.'],
    catalog: ['Spring Boot Product Catalog API', 'Implemented Java REST endpoints backed by MySQL, versioned schemas with Flyway, and verified endpoints with Postman.'],
    'fleet-db': ['Autonomous Fleet Management Database', 'Created SQL Server views and stored procedures for tracking and closing requests. Verified expected permissions with a restricted account.'],
    'clinical-vr': ['Clinical VR Simulation & Headset Deployment', 'Built branching C# interactions in Unity and tested and deployed clinical scenarios across Meta Quest devices using ArborXR.'],
    'aircraft-animation': ['Aircraft Door & Catering Truck Safety Animation', 'Modeled aircraft-door and catering-truck procedures in 3D to illustrate equipment positioning, approach, and back-off for safety training.'],
  };

  function initialProfile(search, referrer) {
    const params = new URLSearchParams(search);
    const aliases = new Map([
      ['data', 'data'], ['ml', 'machine-learning'], ['pwc', 'audit-risk'],
      ['delta', 'delta-air-lines'], ['american', 'american-airlines'], ['aa', 'american-airlines'],
    ]);
    const requested = (params.get('focus') ?? params.get('company') ?? '').trim().toLowerCase().replace(/\s+/g, '-');
    if (requested) {
      const key = aliases.get(requested) ?? requested;
      return Object.hasOwn(profiles, key) ? key : 'general';
    }
    if (referrer) {
      const domain = new URL(referrer).hostname.replace(/^www\./, '');
      const companies = { 'delta.com': 'delta-air-lines', 'aa.com': 'american-airlines', 'pwc.com': 'audit-risk' };
      for (const [company, profile] of Object.entries(companies)) {
        if (domain === company || domain.endsWith('.' + company)) return profile;
      }
    }
    return 'general';
  }

  function content(key, data) {
    const [, headline, experience, selectedProjects, skills] = profiles[key];
    const { education, contact } = data;
    const rows = [];
    const add = (text, style = 'body', detail = {}) => rows.push({ text, style, ...detail });
    add('Saurav Poudel', 'name');
    add(headline, 'headline');
    const portfolio = 'https://poudelsv.github.io/portfolio-atlas/';
    const email = 'sauravpoudel071@gmail.com';
    const contacts = [
      { text: 'Open to relocate' },
      { text: email, url: 'mailto:' + email },
      { text: contact.phone.replace(/^(\d{3})-/, '($1) ') },
      ...[contact.linkedin, data.github, portfolio].map(url => ({
        text: url.replace(/^https:\/\//, '').replace(/\/$/, ''), url,
      })),
    ];
    add(contacts.map(item => item.text).join(' | '), 'contact', { contacts });
    add('Technical Skills', 'heading');
    const listedSkills = skills.split(', ');
    const knownLanguages = new Set(data.skills.find(group => group.category === 'Languages').items);
    const toolNames = new Set([
      ...data.projects.flatMap(project => project.tools),
      ...data.skills.flatMap(group => group.items),
    ]);
    const groups = { Methods: [], Languages: [], 'Platforms & tools': [] };
    for (const skill of listedSkills) {
      const group = knownLanguages.has(skill) ? 'Languages' :
        toolNames.has(skill) || skill === 'AWS' || skill === 'AWS Bedrock' ? 'Platforms & tools' : 'Methods';
      groups[group].push(skill);
    }
    for (const [label, items] of Object.entries(groups)) {
      if (items.length) add(items.join(', '), 'skill', { label });
    }
    add('Experience', 'heading');
    const jobs = experience.map(([id, ...bullets]) => ({
      job: data.experience.find(item => item.title === roles[id]),
      bullets,
    }));
    jobs.sort((a, b) => data.experience.indexOf(a.job) - data.experience.indexOf(b.job));
    for (const { job, bullets } of jobs) {
      const organization = job.organization.replace('University of Cincinnati College of Nursing', 'University of Cincinnati, College of Nursing');
      const location = job.location.endsWith('Remote') ? 'Remote' : job.location.split(' · ')[0];
      add(job.title + ' | ' + location, 'entry', { label: organization, date: job.dates });
      for (const index of bullets) add(job.highlights[index], 'bullet');
    }
    add('Projects', 'heading');
    for (const id of selectedProjects) {
      const [title, detail] = projects[id];
      add(title, 'entry');
      add(detail, 'bullet');
    }
    add('Education', 'heading');
    add(education.degree + ' | ' + education.focus, 'entry', {
      label: education.school, date: 'Expected ' + education.graduation,
    });
    add('GPA ' + education.gpa + ' | ' + data.honors.filter(item =>
      /Dean.s List|National Co-op Ambassador|UC Global/.test(item)).join(' | '));
    add('Certifications & Affiliations', 'heading');
    add(data.certifications[0] + ' | ' + data.certifications[1]);
    add('Theta Tau Professional Engineering Fraternity, Iota Gamma Chapter');
    return rows;
  }

  return { profiles, initialProfile, content };
})();
