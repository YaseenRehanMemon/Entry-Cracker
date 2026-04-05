# User Attempt Report

Generated on: `2026-04-03`  
Source: local PostgreSQL database for `entrycracker`

## Scope

This report is based on `UserAttempt` rows joined through:

- `UserAttempt -> Question -> Chapter -> Book -> Subject -> Exam`

It answers:

- which books users have attempted
- how many attempts each user has per book
- which books have the most attempts overall
- which users have the most attempts overall

## Exported Files

- [book_attempt_summary.csv](/home/yaseen/projects/Entry-Cracker/tmp_reports/user_attempts/book_attempt_summary.csv)
- [user_book_attempts.csv](/home/yaseen/projects/Entry-Cracker/tmp_reports/user_attempts/user_book_attempts.csv)
- [top_users_summary.csv](/home/yaseen/projects/Entry-Cracker/tmp_reports/user_attempts/top_users_summary.csv)

## Headline Numbers

- Total users with at least one recorded attempt: `86`
- Total books with at least one recorded attempt: `18`
- Total recorded user attempts: `1,870`

## Top Books By Total Attempts

1. `OETP NET Physics` — `364` attempts, `5` users
2. `Dogar MDCAT Biology` — `330` attempts, `20` users
3. `OETP NET Mathematics` — `240` attempts, `14` users
4. `Dogar ECAT Mathematics` — `162` attempts, `10` users
5. `KIPS FUNG Math` — `154` attempts, `12` users
6. `OETP NET English` — `112` attempts, `5` users
7. `KIPS MDCAT Biology` — `109` attempts, `10` users
8. `NET Engineering FLP 1` — `86` attempts, `2` users
9. `KIPS FUNG Physics` — `78` attempts, `5` users
10. `OETP NET Intelligence` — `59` attempts, `9` users

## Top Books By Unique Users

1. `Dogar MDCAT Biology` — `20` users, `330` attempts
2. `OETP NET Mathematics` — `14` users, `240` attempts
3. `KIPS FUNG Math` — `12` users, `154` attempts
4. `KIPS MDCAT Biology` — `10` users, `109` attempts
5. `Dogar ECAT Mathematics` — `10` users, `162` attempts
6. `OETP NET Intelligence` — `9` users, `59` attempts
7. `OETP NET English` — `5` users, `112` attempts
8. `OETP NET Physics` — `5` users, `364` attempts
9. `KIPS FUNG Physics` — `5` users, `78` attempts
10. `KIPS MDCAT Physics` — `4` users, `53` attempts

## Top Users By Total Attempts

1. `Muhammad Yahya Noor` — `170` attempts across `2` books
2. `TX_ Boogey` — `155` attempts across `1` book
3. `nabiha` — `115` attempts across `2` books
4. `Admin` — `98` attempts across `9` books
5. `John Doe` — `73` attempts across `2` books
6. `Afroz` — `70` attempts across `1` book
7. `Aqsa Rasheed` — `60` attempts across `1` book
8. `Ayesha naeem` — `59` attempts across `2` books
9. `mairajshujaat` — `52` attempts across `2` books
10. `wajeeha fatima` — `48` attempts across `3` books

## Users With Widest Book Coverage

1. `Admin` — `9` books, `98` attempts
2. `wajeeha fatima` — `3` books, `48` attempts
3. `B Ain` — `3` books, `22` attempts
4. Several users are currently spread across `2` books each

## Strongest User-Book Pairs

These are the heaviest attempt concentrations on a single book:

1. `TX_ Boogey -> OETP NET Physics` — `155` attempts
2. `Muhammad Yahya Noor -> OETP NET Physics` — `140` attempts
3. `nabiha -> NET Engineering FLP 1` — `72` attempts
4. `Afroz -> OETP NET English` — `70` attempts
5. `Aqsa Rasheed -> Dogar ECAT Mathematics` — `60` attempts
6. `John Doe -> OETP NET Physics` — `44` attempts
7. `nabiha -> KIPS FUNG Math` — `43` attempts
8. `Abdul Ahad Ashraf -> Dogar MDCAT Biology` — `43` attempts
9. `Lyan Ihsan -> OETP NET Mathematics` — `40` attempts
10. `Ayesha naeem -> KIPS FUNG Math` — `39` attempts

## Observations

- `NET` content is currently dominating raw attempt volume, especially `OETP NET Physics` and `OETP NET Mathematics`.
- `Dogar MDCAT Biology` has the broadest spread of student activity with `20` distinct users, which makes it the strongest candidate for a “most active widely-used book”.
- Some books show high total attempts from only a few users. Example: `OETP NET Physics` has the highest attempt volume but only `5` users.
- Admin activity is present in the dataset and slightly affects cross-book coverage stats.
- `NET Engineering FLP 1` appears in this report because it is stored as a book-linked attempt source in the current schema joins.

## Recommended Next Admin Views

If you want this surfaced inside the admin portal, the most useful additions would be:

- per-user “attempted books” table in Manage Users
- overall “top books by attempts” admin card/table
- filter by date range
- filter by mode: `PRACTICE` vs `TEST`
- exclude admin users from analytics by default

## Notes

- This report uses `UserAttempt` only. It does not include anonymous landing-demo attempts from `GuestPracticeAttempt`.
- Counts reflect the current local database state at the time of export.
