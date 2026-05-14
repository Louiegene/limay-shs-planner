# Design Spec: Signatories Module

## 1. Overview
The **Signatories Module** allows teachers to manage a pool of personnel and dynamically assign them to lesson plans. It ensures that every exported document has the correct "Prepared", "Checked", "Reviewed", and "Noted" signatures.

## 2. Requirements
- **Pool Management:** A settings page to add/edit/delete personnel.
- **Dynamic Assignment:** Ability to select up to 4 signatories from the pool during the lesson generation process.
- **Role Assignment:** For each selected signatory, the teacher must specify their role (e.g., Prepared by, Checked by).
- **Persistence:** Signatories are saved with the lesson plan document to ensure historical accuracy.
- **Layout:** A horizontal 4-column layout at the bottom of the lesson plan. Each column contains 3 rows:
  1. Role (e.g., **Prepared by:**)
  2. Name (e.g., **JUAN DELA CRUZ**) - Underlined
  3. Title (e.g., Teacher III)

## 3. Data Model

### `signatories` Table
| Column | Type | Description |
|--------|------|-------------|
| id | UUID | Primary Key |
| name | TEXT | Full name of the person |
| title | TEXT | Official job title/designation |
| created_at | TIMESTAMP | Creation date |

### `lesson_plans` (Updated)
| Column | Type | Description |
|--------|------|-------------|
| ... | ... | Existing columns |
| signatories | JSONB | Array of selected signatories with their assigned roles |

Example JSONB structure:
```json
[
  { "role": "Prepared by", "name": "JUAN DELA CRUZ", "title": "Teacher III" },
  { "role": "Checked by", "name": "MARIA SANTOS", "title": "MT-I" },
  { "role": "Reviewed by", "name": "JOSE RIZAL", "title": "Dept. Head" },
  { "role": "Noted by", "name": "APOLINARIO MABINI", "title": "Principal II" }
]
```

## 4. User Interface

### Settings Page (`/settings`)
- A simple table or list of people.
- Form to add new signatories (Name and Title).
- Edit and Delete actions.

### Generator Page (`/generator`)
- A "Signatories" section in the form.
- 4 selection slots.
- Each slot has a dropdown for "Person" (from pool) and a dropdown/text field for "Role".

## 5. Success Criteria
- Signatories can be managed in the settings.
- Signatories are correctly saved when a lesson plan is generated.
- The exported PDF/Preview shows the 4-column layout at the bottom.
