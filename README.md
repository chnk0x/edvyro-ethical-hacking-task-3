# EdVyro Ethical Hacking Internship – Task 3

## Web Application Security Assessment

This repository contains my Task 3 submission for the EdVyro Ethical Hacking Virtual Internship.

The assessment focuses on identifying and documenting web application security vulnerabilities using an isolated local practice environment.

## Assessment Scope

The assessment covers the following security areas:

- Authentication and session management
- Broken access control
- Input validation and injection vulnerabilities
- Security misconfigurations
- HTTP security headers
- Cross-Origin Resource Sharing (CORS)

## Findings Summary

A total of **17 security findings** were documented and assessed.

Each finding includes its observation, potential impact, severity, and recommended remediation.

## Repository Structure

```text
edvyro-ethical-hacking-task-3/
├── evidence/
│   ├── F-01.txt
│   ├── F-02.txt
│   ├── ...
│   ├── F-17.txt
│   └── proofs-before.txt
├── practice-target/
│   └── test/
│       └── proofs.test.js
├── findings-workbook.xlsx
├── web-testing-findings.docx
├── web-testing-findings.pdf
└── README.md
```

## Testing

Automated proof tests were created to validate the identified vulnerabilities in the pre-remediation state.

Baseline results:

- Total tests: 17
- Passed: 0
- Failed: 17

The failed tests represent the vulnerable conditions observed before remediation.

## Deliverables

| File | Description |
|---|---|
| `findings-workbook.xlsx` | Vulnerability findings and test log |
| `web-testing-findings.pdf` | Final security assessment report |
| `web-testing-findings.docx` | Editable assessment report |
| `proofs.test.js` | Automated vulnerability proof tests |
| `evidence/` | Redacted evidence summaries and baseline test log |

## Safety and Authorization

All testing was conducted against the provided local practice application in an authorized lab environment.

Evidence has been redacted to avoid exposing credentials, session values, and personal information.

No real-world systems were targeted.

## Disclaimer

This repository is intended for educational and ethical cybersecurity learning purposes only.
