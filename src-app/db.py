# Run SQL with psql inside the database container, so no Python driver is needed.
import pathlib,subprocess

here=pathlib.Path(__file__).parent

def psql(sql,database=None):
    """Run a script in one transaction and return the output. Without database, use POSTGRES_DB."""
    command=['docker','compose','exec','-T','db','sh','-c',
             'exec psql -X -q -t -A -v ON_ERROR_STOP=1 -1 -U "$POSTGRES_USER" -d "${1:-$POSTGRES_DB}"',
             'sh',database or '']
    result=subprocess.run(command,cwd=here,input=sql,capture_output=True,text=True,encoding='utf-8')
    if result.returncode:
        raise RuntimeError(result.stderr.strip())
    return result.stdout.strip()
