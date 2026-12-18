# Severity and business impact

## Likelihood x impact

Rate each finding with two numbers from 1 to 5 and multiply them. The workbook does the sum and the label.

| Score | Likelihood: how easy and how exposed | Impact: what happens if it is used |
|---|---|---|
| 5 | Anyone on the internet, no skill, no login | Full control of the site or every user's personal data |
| 4 | Any logged-in user, simple steps | One account taken over, or many users' personal data |
| 3 | Needs a victim to click, or some skill | Changes or leaks limited data; one user affected |
| 2 | Needs a privileged account or unusual conditions | Small information leak that helps further attacks |
| 1 | Theoretical, or needs local access | Cosmetic, no real harm |

| Score | Severity |
|---|---|
| 20 to 25 | Critical |
| 12 to 16 | High |
| 6 to 10 | Medium |
| 1 to 5 | Low |

Write the reason next to the numbers: "L4, any student account can do it with a changed number in the URL; I4, every
user's phone number." A severity without a reason is the most common weakness in student reports.

## Business impact for a college notice board

Say who is harmed and how, in words a principal understands:

- **Students' personal data** (phone numbers, emails): privacy harm, legal duties under the Digital Personal Data
  Protection Act, 2023, loss of trust.
- **Admin control**: anyone can post official-looking notices, change exam information or export everyone's data.
- **Notices and comments**: false information in front of every student, or traps that run in their browsers.
- **Availability**: exam-time notices that cannot be read.

Avoid exaggeration ("hackers can take over the college"); avoid understatement ("minor issue") for things that expose
everyone's data.

## Root cause, not just symptom

"The search page shows HTML" is the symptom. "Templates insert user input without escaping; the same helper is skipped in
two places" is the root cause. Fixing the cause fixes the siblings too.
