\# EdVyro Ethical Hacking Internship – Task 3



\## Web Application Security Assessment



This repository contains my Task 3 submission for the EdVyro Ethical Hacking Virtual Internship.



The assessment focuses on identifying and documenting web application security vulnerabilities using an isolated local practice environment.



\## Assessment Scope



The assessment covers the following areas:



\- Authentication vulnerabilities

\- Broken access control

\- Input validation and injection issues

\- HTTP security headers

\- Session management

\- Cross-Origin Resource Sharing (CORS)



\## Findings



A total of \*\*17 security findings\*\* were documented.



Each finding includes its observation, security impact, severity, and recommended remediation.



\## Repository Structure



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

└── web-testing-findings.pdf

```



\## Testing



The proof tests are designed to demonstrate the identified vulnerabilities in the pre-remediation state.



The baseline test results recorded:



\- Total tests: 17

\- Passed: 0

\- Failed: 17



These failures represent the expected vulnerable conditions before remediation.



\## Evidence and Reporting



\- `findings-workbook.xlsx` – Finding register and test log.

\- `web-testing-findings.pdf` – Final assessment report.

\- `web-testing-findings.docx` – Editable report.

\- `practice-target/test/proofs.test.js` – Automated proof tests.

\- `evidence/` – Redacted evidence summaries and baseline test output.



\## Safety Notice



All testing was performed against the provided local practice application in an authorized lab environment.



The evidence has been redacted to avoid exposing credentials, session values, and personal information.



No real-world systems were targeted.



\## Disclaimer



This repository is intended for educational and ethical cybersecurity learning purposes only.

