'use strict';

const puzzles = [
  {
    answer: 'A',
    rows: [
      ['C', 'T', 'A pet that purrs', 'A kitten grows up to be one.'],
      ['M', 'P', 'A foldable guide to streets', 'Find landmarks on it before you set out.'],
    ],
    hint: 'Both shared tiles use the first vowel in the alphabet.',
  },
  {
    answer: 'O',
    rows: [
      ['F', 'X', 'A wild animal with a bushy tail', 'Its tail is called a brush.'],
      ['P', 'T', 'A vessel for cooking soup', 'This can also hold a plant on a windowsill.'],
    ],
    hint: 'Think of a red animal with pointed ears.',
  },
  {
    answer: 'E',
    rows: [
      ['ST', 'P', 'One footfall', 'A pedometer counts each one.'],
      ['N', 'ST', 'A home built out of twigs', 'Eggs may be tucked inside it.'],
    ],
    hint: 'Follow the bird back to its home.',
  },
  {
    answer: 'I',
    rows: [
      ['BR', 'CK', 'A baked block for building', 'A mason stacks these with mortar.'],
      ['SP', 'N', 'Turn round and round', 'A top does this after you twist it.'],
      ['DR', 'FT', 'Float along slowly', 'An untied boat can do this without anyone rowing.'],
    ],
    hint: 'The last word describes a leaf carried by a slow current.',
  },
  {
    answer: 'U',
    rows: [
      ['CL', 'B', 'A group you join around a hobby', 'Readers might form one to discuss a book each month.'],
      ['PL', 'M', 'A purple fruit with a stone', 'It can have a dusty white coating on its skin.'],
      ['BL', 'SH', 'Turn pink from embarrassment', 'It is also a cosmetic for the cheeks.'],
    ],
    hint: 'The fruit is what prunes are made from.',
  },
  {
    answer: 'A',
    rows: [
      ['PL', 'NE', 'An aircraft with fixed wings', 'The same word can mean a flat surface in geometry.'],
      ['SH', 'DE', 'A cooler patch beneath a tree', 'It can also mean a particular version of a color.'],
      ['CR', 'FT', 'Skill in making things by hand', 'Pottery and weaving are examples.'],
    ],
    hint: 'A parasol gives you the middle word.',
  },
  {
    answer: 'O',
    rows: [
      ['SH', 'RE', 'Land right along the water', 'A swimmer in a lake heads back here.'],
      ['FL', 'AT', 'Stay on the surface of water', 'It can also be a decorated platform in a parade.'],
      ['BR', 'OK', 'A small stream', 'Writers often describe it as babbling.'],
    ],
    hint: 'A cork does the middle thing if you drop it in a pond.',
  },
  {
    answer: 'E',
    rows: [
      ['R', 'EF', 'A ridge of coral beneath the sea', 'It forms a famous offshore barrier in Australia.'],
      ['CR', 'ST', 'The highest point of a wave', 'The same word names the tuft on a cockatoo’s head.'],
      ['FR', 'IGHT', 'Goods carried by train or ship', 'A train carrying it has cars for cargo instead of passengers.'],
      ['R', 'SCUE', 'Save someone from danger', 'A shelter might do this for a stray animal.'],
    ],
    hint: 'Something can give you a fright. One extra letter makes that word into cargo.',
  },
  {
    answer: 'I',
    rows: [
      ['ARCH', 'VE', 'A collection of old records', 'A historian might consult one for original letters.'],
      ['GL', 'MPSE', 'A very brief look', 'You might catch one through a closing door.'],
      ['L', 'BRARY', 'A place that lends books', 'You can usually reserve a title or renew a loan there.'],
      ['SCR', 'PT', 'Written lines for actors', 'A programmer can use the same word for a short set of instructions.'],
    ],
    hint: 'A whisper, a glance, a quick peek. The second word means the last two.',
  },
  {
    answer: 'U',
    rows: [
      ['Q', 'ARTZ', 'The crystal that regulates many watches', 'Amethyst is a purple form of this mineral.'],
      ['A', 'RORA', 'A glow in the sky near a pole', 'Its name also belongs to the Roman goddess of dawn.'],
      ['P', 'LSAR', 'A star remnant that emits regular radio pulses', 'Its beam sweeps past Earth like a lighthouse.'],
      ['L', 'MEN', 'A unit of light output', 'Look for this on a bulb’s box alongside watts.'],
    ],
    hint: 'The second word is another name for the northern or southern lights.',
  },
];
