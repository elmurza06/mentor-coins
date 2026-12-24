-- 8 fictional students. Any match with real people is accidental.
insert into public.students (slug, name, course, group_name, subjects, bio) values
  ('aidana-k',  'Aidana Kemelova',   3, 'SE-1-23', array['Databases','Web Development'],        'Can explain SQL joins with snacks.'),
  ('timur-b',   'Timur Bekov',       3, 'CS-2-23', array['Algorithms','Python'],                'Likes turning homework into small puzzles.'),
  ('nuriza-a',  'Nuriza Asanova',    2, 'SE-1-24', array['Computer Networks','Linux'],          'Packet Tracer labs, step by step.'),
  ('erlan-s',   'Erlan Sydykov',     2, 'SE-2-24', array['Operating Systems','C Programming'],  'Helps with pointers and processes.'),
  ('saltanat-m','Saltanat Myrzaeva', 2, 'CS-1-24', array['Discrete Math','Algorithms'],         'Proofs without panic.'),
  ('daniyar-t', 'Daniyar Toktogulov',1, 'SE-1-25', array['English','Web Development'],          'HTML/CSS basics and English for IT.'),
  ('meerim-o',  'Meerim Omurova',    1, 'CS-2-25', array['Python','Discrete Math'],             'First-year, but strong at Python.'),
  ('azamat-zh', 'Azamat Zhumaliev',  3, 'SE-2-23', array['Software Engineering','Databases'],   'UML, requirements and team projects.');
