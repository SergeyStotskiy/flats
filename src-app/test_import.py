# Tests:  python3 -m unittest -v   (the database container must be running)
# The integration tests use a separate database, flats_test, and delete it afterwards.
import subprocess,unittest

from db import here,psql
from import_data import counts,import_data,load,record
from migrate import migrate

TEST_DB='flats_test'

FLAT={'id':'https://dom.ria.com/a','price':50000,'area':64.5,'k':None,'floor':2,'fl':None,'rooms':3,
      'date':'2026-12-14','name':'вул. Перлинна  [Таїрова]','urls':['https://dom.ria.com/a','https://www.olx.ua/b'],
      'geo':[46.4,30.7,1],'score':60,'why':'','ren':True,'gas':False,'gen':False,'brick':False,'raw':False,
      'note':'','kind':'','pick':False,'pm':775}

class RecordTest(unittest.TestCase):
    def test_district_is_taken_out_of_the_name(self):
        r=record(FLAT,[],None)
        self.assertEqual((r['district'],r['name']),('Таїрова','вул. Перлинна'))

    def test_name_without_district(self):
        r=record({**FLAT,'name':'Срочно!'},[],None)
        self.assertEqual((r['district'],r['name']),(None,'Срочно!'))

    def test_price_and_text_belong_to_the_main_link_only(self):
        main,other=record(FLAT,[],'text')['listings']
        self.assertEqual((main['source'],main['price'],main['description']),('dom.ria.com',50000,'text'))
        self.assertEqual((other['source'],other['price'],other['description']),('olx.ua',None,None))

    def test_links_keep_their_order_and_removal(self):
        listings=record(FLAT,[],None,gone=True)['listings']
        self.assertEqual([(l['position'],l['removed']) for l in listings],[(0,True),(1,True)])

    def test_missing_location(self):
        r=record({**FLAT,'geo':None},[],None)
        self.assertEqual((r['latitude'],r['longitude'],r['approximate_location']),(None,None,False))

class ImportTest(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.drop()
        # CREATE DATABASE cannot run inside a transaction, so admin() does not use psql() with -1
        cls.admin(f'CREATE DATABASE {TEST_DB}')
        cls.addClassCleanup(cls.drop)
        migrate(TEST_DB)
        cls.records=load()
        import_data(cls.records,TEST_DB)
        cls.first=counts(TEST_DB)
        import_data(cls.records,TEST_DB)

    @staticmethod
    def admin(statement):
        subprocess.run(['docker','compose','exec','-T','db','sh','-c',
                        'exec psql -X -q -v ON_ERROR_STOP=1 -U "$POSTGRES_USER" -d "$POSTGRES_DB" -c "$1"',
                        'sh',statement],cwd=here,check=True,capture_output=True)

    @classmethod
    def drop(cls):
        cls.admin(f'DROP DATABASE IF EXISTS {TEST_DB}')

    def test_every_flat_is_imported_with_its_old_id(self):
        stored=set(psql('SELECT old_id FROM flats;',TEST_DB).splitlines())
        self.assertEqual(stored,{r['old_id'] for r in self.records})

    def test_every_link_and_photo_is_imported(self):
        self.assertEqual(self.first['listings'],sum(len(r['listings']) for r in self.records))
        self.assertEqual(self.first['photos'],sum(len(r['photos']) for r in self.records))

    def test_listings_of_gone_flats_are_marked_removed(self):
        removed=psql('SELECT count(*) FROM listings WHERE removed_at IS NOT NULL;',TEST_DB)
        self.assertEqual(int(removed),sum(l['removed'] for r in self.records for l in r['listings']))

    def test_second_import_adds_nothing(self):
        self.assertEqual(counts(TEST_DB),self.first)

    def test_second_migration_run_does_nothing(self):
        self.assertEqual(migrate(TEST_DB),[])

    def test_duplicate_old_id_is_rejected(self):
        with self.assertRaisesRegex(RuntimeError,'flats_old_id_key'):
            psql('''INSERT INTO flats (old_id, city_id, name, rooms, area, floor)
                    SELECT old_id, city_id, name, rooms, area, floor FROM flats LIMIT 1;''',TEST_DB)

    def test_listing_without_a_flat_is_rejected(self):
        with self.assertRaisesRegex(RuntimeError,'listings_flat_id_fkey'):
            psql("INSERT INTO listings (flat_id, source, url) VALUES (-1, 'x', 'x');",TEST_DB)

if __name__=='__main__':
    unittest.main()
