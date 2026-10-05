import { Difficulty } from '../../models/test-config';

const COMMON = `the be to of and a in that have it for not on with he as you do at this but his by from
they we say her she or an will my one all would there their what so up out if about who get which go me
when make can like time no just him know take people into year your good some could them see other than
then now look only come its over think also back after use two how our work first well way even new want
because any these give day most us is was are been has had were said did made find long down side been
call world hand high keep last never place point right same small sound still such tell turn under while
big both end few great group head home house large left life line live move much must name near need old
open part play read run seem set show sit stand start stop story talk thing three through try walk water
word write young city close country early eye face fact family far feel food form free full game girl
grow hard help hold idea kind land late learn light list mind money month mother night number off often
page paper plan power real room school sea second short since song state study sure system table test
think today town tree true until watch week white whole why without woman yes yet able above across
almost along always among answer area ask away become begin best better black body book boy bring build
car carry case change child class clear color common cut dark deep door draw dream drive easy enough
even every example fall fast father field fine fire follow friend front given glad green ground happy
hear heart horse hour human hundred important inside island job jump king lead less letter listen love
low main map mark matter mean measure meet minute miss morning music notice object order paint pass
person pick plant pull push question quick rain reach rest river road rock round rule save science
season seed sell send serve ship simple sing sleep slow snow soft space speak special spell spring
square star stay step strong summer sun table teach team thought tiny top travel voice wait warm wash
wheel wind winter wish wonder wood yard`;

const ADVANCED = `ability absolute academic accomplish accurate achievement acknowledge acquire adequate
adjacent advantage adventure algorithm allocate alternative ambiguous analysis anticipate apparent
appreciate approach architecture argument assemble assumption atmosphere attention authority available
balance beautiful behavior benefit boundary brilliant calculate capacity category celebrate challenge
character circumstance collaborate commitment communicate community comparison complexity component
concentrate condition confidence consequence considerable consistent construct contribute convenient
creative curiosity decision definition democracy demonstrate dependent describe determine development
dimension discipline discovery distinguish dramatic economy efficient elaborate element eliminate
emphasis encourage engineering environment equivalent essential establish evaluate eventually evidence
examine exceptional experience experiment explanation expression extraordinary facility familiar
fundamental generation geography gradually guarantee hypothesis identical illustrate imagination
immediate implement independent indicate individual influence information initiative innovation
instrument intelligence interpret investigate keyboard knowledge landscape legitimate literature
magnificent maintenance mathematics mechanism memorable methodology momentum narrative negotiate
objective obviously occasion opportunity organization original particular perspective phenomenon
philosophy potential practical precision preference preparation principle priority procedure
productive professional proportion psychology quantity recognize recommend reflection relationship
remarkable represent requirement resolution responsible significant similarity sophisticated strategy
structure substantial sufficient technology temperature tradition transform transition ultimately
understanding universal variable velocity vocabulary wonderful`;

const PUNCTUATION = [',', '.', ';', '?', '!', ':'];

function split(text: string): readonly string[] {
  return [...new Set(text.split(/\s+/).filter(Boolean))];
}

export const WORD_BANK: Record<Difficulty, readonly string[]> = {
  easy: split(COMMON),
  medium: split(`${COMMON} ${ADVANCED}`),
  hard: split(ADVANCED),
};

export function decorateHard(word: string, rng: () => number): string {
  const roll = rng();
  if (roll < 0.15) return word[0].toUpperCase() + word.slice(1);
  if (roll < 0.3) return word + PUNCTUATION[Math.floor(rng() * PUNCTUATION.length)];
  return word;
}
