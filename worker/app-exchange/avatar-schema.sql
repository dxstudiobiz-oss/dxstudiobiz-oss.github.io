CREATE TABLE IF NOT EXISTS member_avatars (
  person TEXT PRIMARY KEY REFERENCES people(id) ON DELETE CASCADE,
  public_key TEXT NOT NULL UNIQUE CHECK(length(public_key)=64),
  jpeg TEXT NOT NULL CHECK(length(jpeg)<=64000)
);
