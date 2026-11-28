-- Profile pictures: avatar is the user's choice ('p:<preset>' or 'u:<url>'), photo_url is the sign-in provider's photo (Google via Pollar).
alter table users add column if not exists avatar text;
alter table users add column if not exists photo_url text;
