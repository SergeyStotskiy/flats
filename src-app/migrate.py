# Apply new files from migrations/ in name order:  python3 migrate.py
# Applied names are kept in schema_migrations. Never edit an applied file: add a new one.
from db import here,psql

def migrate(database=None):
    psql('''SET client_min_messages = warning;
            CREATE TABLE IF NOT EXISTS schema_migrations (
                name text PRIMARY KEY,
                applied_at timestamptz NOT NULL DEFAULT now());''',database)
    applied=set(psql('SELECT name FROM schema_migrations;',database).split())
    new=[f for f in sorted((here/'migrations').glob('*.sql')) if f.name not in applied]
    for f in new:
        # one transaction: the change and its record are saved together, or neither is
        psql(f.read_text(encoding='utf-8')+f"\nINSERT INTO schema_migrations (name) VALUES ('{f.name}');",database)
    return [f.name for f in new]

if __name__=='__main__':
    print('applied:',', '.join(migrate()) or 'nothing new')
