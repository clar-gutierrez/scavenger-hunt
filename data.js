// The hunt collection. Every place lists where its details came from and when they were checked.
// Checks use published sources, not site visits.
//   at: a compass item. The app gives a direction and distance instead of telling you where it is.
//   retired: no longer dealt, because the place has changed. Kept so that past hunts still open.
//   spot: the address of a compass item, shown once they are close, because phones drift between buildings.
//   anywhere: can be done wherever you are.   long: a detour, left out of 2 hour hunts.
import { PUZZLES } from './puzzles.js';
export const START = {
  name: 'Corner of 5th and Laurel',
  detail: 'Central Park, San Mateo',
  lat: 37.5628, lng: -122.3222,
  map: 'https://www.google.com/maps/search/?api=1&query=E+5th+Ave+%26+Laurel+Ave%2C+San+Mateo%2C+CA',
  parking: 'The Tennis Court Garage on 5th Avenue costs $0.75 an hour. City garages are free on Sundays.',
  source: 'https://www.cityofsanmateo.org/4123',
};
const CHECKED = '2026-12-25';
const TOUR = 'https://dsma.org/wp-content/uploads/2022/03/DT-Historic-Tour-Final.pdf'; // the city's own walking tour of downtown
const town = (id, pts, title, clue, counts, more = {}) => ({ id, zone: 'downtown', pts, title, clue, counts, source: TOUR, checked: '2026-12-26', ...more });
const GARDEN = { weekday: [10, 16], weekend: [11, 16], closed: ['12-25'] }; // Japanese Garden, 24 hour San Mateo time

export const ITEMS = [
  // Ten points: places
  { id: 'giraffe', zone: 'park', pts: 10, title: 'A giraffe made of copper', clue: 'He has been smiling at this corner of the park since 1978.', counts: 'His whole neck and head are in the photo.', source: 'https://en.wikipedia.org/wiki/Central_Park_(San_Mateo)', checked: CHECKED },
  { id: 'pagoda', zone: 'park', pts: 10, title: 'A stone pagoda with five levels', clue: 'Look inside the Japanese Garden in Central Park. Dogs are not allowed in.', counts: 'All five levels are in the photo, taken from the garden path.', source: 'https://cityofsanmateo.org/index.aspx?NID=3319', checked: CHECKED, hours: GARDEN },
  { id: 'koi', zone: 'park', pts: 10, title: 'A fish the color of a sunset', clue: 'They glide around the pond in the Japanese Garden. Dogs are not allowed in.', counts: 'At least one orange, red or gold fish can be seen. Please don’t feed them.', source: 'https://cityofsanmateo.org/index.aspx?NID=3319', checked: CHECKED, hours: GARDEN },
  { id: 'gazebo', zone: 'park', pts: 10, title: 'Where people say “I do” among the roses', clue: 'Look for a small gazebo in Central Park.', counts: 'The whole gazebo is in the photo. If there is a wedding, admire it from far away and swap this one.', source: 'https://en.wikipedia.org/wiki/Central_Park_(San_Mateo)', checked: CHECKED },
  { id: 'grandstand', zone: 'park', pts: 10, title: 'A ball field that opened in 1922', clue: 'It has its own grandstand, in the western corner of Central Park.', counts: 'The grandstand or scoreboard is in the photo, taken from outside the fence.', source: 'https://en.wikipedia.org/wiki/Central_Park_(San_Mateo)', checked: CHECKED },
  { id: 'diagonal', zone: 'downtown', pts: 10, title: 'A crossing you can walk diagonally', clue: 'All the cars stop at once. Look along B Street downtown.', counts: 'The corner is in the photo, taken from the sidewalk and not from the road.', source: 'https://cityofsanmateo.org/4448/B-Street-Pedestrian-Mall-Improvements', checked: CHECKED },
  town('checker', 10, 'A checkerboard near the sky', 'Red and white squares run along a building near the El Camino Real end of East 3rd Avenue.', 'The red and white pattern is in the photo, taken from the sidewalk.'),
  town('tudor', 10, 'A shop from an English storybook', 'It has dark beams, a fancy chimney and a pointy roof. Look along East 3rd Avenue.', 'The beams or the chimney are in the photo, taken from the sidewalk.'),
  town('engines', 10, 'Doors made for fire engines', 'The engines moved out long ago. Look on South Ellsworth Avenue, near 1st.', 'The big doors are in the photo, taken from the sidewalk.'),
  town('menu', 10, 'A dish neither of you has ever tried', 'Read the menus in the windows downtown.', 'The name of the dish can be read. Bonus pride if you order it one day.', { source: undefined, checked: undefined }),
  town('neon', 10, 'A sign made of light', 'Neon is best, but any glowing shop sign counts.', 'It is switched on.', { source: undefined, checked: undefined }),
  town('goodlife', 10, 'A giant painting beside the train station', 'You can see it without going onto the platform.', 'Most of the mural is in the photo. Stay on the sidewalk, away from the tracks.', { source: 'https://en.wikipedia.org/wiki/San_Mateo_station' }),
  // Ten points: anywhere
  { id: 'shadow', pts: 10, title: 'A shadow that looks like an animal', clue: 'Anything can cast it, including the two of you.', counts: 'You both agree on which animal it is.', anywhere: true },
  { id: 'reflection', pts: 10, title: 'Both of you in one reflection', clue: 'A window, a puddle, something shiny. No mirrors from a bag.', counts: 'You can both be seen, and no strangers are in the shot.', anywhere: true },
  { id: 'older', pts: 10, title: 'Something older than both of you added together', clue: 'You need a date or a good argument.', counts: 'You both believe it.', anywhere: true },
  { id: 'door', pts: 10, title: 'A front door in a color you love', clue: 'Shops count. Stay on the sidewalk.', counts: 'The door fills most of the photo and nobody is in the doorway.', anywhere: true },
  { id: 'letters', pts: 10, title: 'The first letters of both your names', clue: 'Signs, branches, cracks in the ground. Letters can be found or imagined.', counts: 'Both letters are in one photo.', anywhere: true },
  { id: 'heart', pts: 10, title: 'A heart that nobody drew', clue: 'Leaves, stones, stains and clouds all count.', counts: 'You can both see the heart without turning the phone.', anywhere: true },
  { id: 'face', pts: 10, title: 'A face in something that isn’t alive', clue: 'Buildings and drainpipes are full of them.', counts: 'It has at least two eyes and a mood. Name the mood.', anywhere: true },
  { id: 'tiny', pts: 10, title: 'Something tiny that looks huge', clue: 'Get the phone low and close.', counts: 'It is smaller than a thumb but fills the photo.', anywhere: true },
  // Twenty points: places
  { id: 'dog', zone: 'park', pts: 20, title: 'A metal dog standing guard', clue: 'He is older than the park. Look near the 9th Avenue entrance.', counts: 'The whole dog is in the photo.', source: 'https://sanmateoarboretum.org/central-park/', checked: CHECKED },
  { id: 'roof', zone: 'park', pts: 20, title: 'A sport played on a roof', clue: 'Cars sleep underneath it, on the 5th Avenue side of the park.', counts: 'The photo shows the courts or their fence, with the garage below. Take it from the ground or the public stairs.', source: 'https://en.wikipedia.org/wiki/Central_Park_(San_Mateo)', checked: CHECKED },
  { id: 'carving', zone: 'downtown', pts: 20, title: 'Four women carved in wood above a door', clue: 'They have watched people post their letters on South Ellsworth Avenue since the 1930s.', counts: 'All four women are in the photo, taken from the sidewalk.', source: 'https://livingnewdeal.org/projects/post-office-wood-carving-san-mateo-ca/', checked: CHECKED },
  { id: 'crest', zone: 'downtown', pts: 20, title: 'A face, figure or crest above a shopfront', clue: 'Downtown rewards people who look up.', counts: 'It is above street level and part of the building.', source: 'https://www.smdailyjournal.com/news/local/san-mateo-downtown-historic-walking-tours-highlight-architecture/article_13c1f1f4-46be-47cc-9035-0f6ba92d259d.html', checked: CHECKED },
  { id: 'tree', zone: 'park', pts: 20, title: 'The tallest tree in Central Park', clue: 'Some of these trees are over 100 years old. Pick your winner.', counts: 'The whole tree is in the photo, with one of you beside it for scale.', source: 'https://en.wikipedia.org/wiki/San_Mateo_Arboretum', checked: CHECKED },
  { id: 'fence', zone: 'park', pts: 20, title: 'A rich family’s iron and stone fence', clue: 'It once ran around a whole estate. Look along the El Camino Real side, from inside the park.', counts: 'The ironwork is in the photo. Stay on the park side, away from the traffic.', source: 'https://sanmateoarboretum.org/central-park/', checked: CHECKED },
  { id: 'ponies', zone: 'park', pts: 20, title: 'A shed where ponies once lived', clue: 'It is left over from the old estate, near the rose garden.', counts: 'The shed is in the photo, taken from the path.', source: 'https://sanmateoarboretum.org/central-park/', checked: CHECKED },
  town('corner', 20, 'A corner with eight sides, more or less', 'A 1931 building on South B Street has windows that bulge out at the corners.', 'One bulging corner is in the photo, from top to bottom.'),
  town('oddfellows', 20, 'A clubhouse for odd people', 'They really called themselves that. They built this brick hall in 1891, on the first block of South B Street below 1st Avenue.', 'The brick windows on the upper floor are in the photo.'),
  town('doctors', 20, 'A doorway full of flowers that never wilt', 'Doctors worked here from 1929. The flowers are made of tile, on East 3rd Avenue.', 'You can see at least one tile flower. Don’t block the door.'),
  town('liar', 20, 'A building that lies about its age', 'It was built in 1925, but the year painted above an upstairs window on South B Street says something else.', 'The painted year can be read.', { retired: true }),
  town('stable', 20, 'Where the horses slept', 'This brick building from 1897 was a stable before it was a garage. It is where 1st Avenue meets South B Street.', 'The brickwork is in the photo, and one of you looks like a horse.'),
  town('radio', 20, 'A shop front that looks like an old radio', 'It was a dime store in 1937. Look for tall lines and patterns on the 200 block of South B Street.', 'The patterns above the shop are in the photo.'),
  town('mosaic', 20, 'A small abstract picture above a door', 'It is made of tiny pieces. The building started as a bank in 1932, near B Street and 3rd Avenue.', 'The picture above the entrance is in the photo.'),
  town('dormers', 20, 'Three round-topped windows in a slate roof', 'Look up along the first blocks of East 3rd Avenue.', 'All three windows are in the photo.'),
  // Twenty points: anywhere
  { id: 'rainbow', pts: 20, title: 'Every color of the rainbow in one photo', clue: 'Red, orange, yellow, green, blue and purple.', counts: 'You can point to all six.', anywhere: true },
  { id: 'match', pts: 20, title: 'One of you matching a wall', clue: 'Match the color or the pattern of what you are wearing.', counts: 'From ten steps away, you nearly disappear.', anywhere: true },
  // Twenty points: compass
  { id: 'phone', zone: 'downtown', pts: 20, title: 'A plaque about a telephone from 1883', clue: 'It is downtown, on a busy old corner.', counts: 'You can read the plaque. If it has gone, a photo of the two street names on the corner counts.', source: 'https://www.hmdb.org/m.asp?m=29548', checked: CHECKED, at: { lat: 37.56645, lng: -122.32327 }, spot: 'the corner of South B Street and 2nd Avenue' },
  { id: 'broke', zone: 'park', pts: 20, title: 'A plaque that says “Go For Broke”', clue: 'It remembers the 442nd Japanese American Combat Team. This is a memorial, so please be respectful.', counts: 'You can read the words. If it has gone, a photo of the spot counts.', source: 'https://www.hmdb.org/m.asp?m=29186', checked: CHECKED, at: { lat: 37.5616, lng: -122.32147 } },
  { id: 'peace', zone: 'park', pts: 20, title: 'A tree planted in 1923, with its own plaque', clue: 'It was planted for people who served in the First World War. Please be respectful.', counts: 'The plaque is in the photo. If it has gone, a photo of the spot counts.', source: 'https://www.hmdb.org/m.asp?m=29181', checked: CHECKED, at: { lat: 37.56095, lng: -122.32232 } },
  { id: 'hotel', zone: 'downtown', pts: 20, title: 'A 1906 hotel with eight-sided windows', clue: 'Three floors of pale brick on 2nd Avenue, with four windows that stick out.', counts: 'Two or more of the windows are in the photo, taken from the sidewalk.', source: 'https://theclio.com/entry/185357', checked: CHECKED, at: { lat: 37.56605, lng: -122.32377 }, spot: 'the 200 block of 2nd Avenue, numbers 215 to 229' },
  // Thirty points: places
  { id: 'poppy', zone: 'park', pts: 30, title: 'Seven steel panels that become one flower', clue: 'It only works from one spot in Central Park. Try the flagpole. This is a memorial, so please be quiet and respectful.', counts: 'The panels line up into a single poppy.', source: 'https://cityofsanmateo.org/4522/About-the-Memorial', checked: CHECKED },
  { id: 'jail', zone: 'downtown', pts: 30, title: 'The City Hall that once had a jail', clue: 'It opened in 1914 on South B Street, south of 2nd Avenue. The old cell is in the basement, so the outside is all you need.', counts: 'The front of the building is in the photo, taken from the sidewalk.', source: 'https://www.smdailyjournal.com/news/local/san-mateo-downtown-historic-walking-tours-highlight-architecture/article_13c1f1f4-46be-47cc-9035-0f6ba92d259d.html', checked: CHECKED },
  { id: 'grand', zone: 'downtown', pts: 30, title: 'The grand hotel that opened in 1927', clue: 'Eight floors on East 3rd Avenue. Now it is full of people starting companies.', counts: 'You can count all eight floors, from the sidewalk.', source: 'https://www.smdailyjournal.com/news/local/benjamin-franklin-was-san-mateos-biggest-hotel/article_aeefd0f3-2558-50fd-a3bc-57a417e55f8c.html', checked: CHECKED },
  { id: 'date', zone: 'downtown', pts: 30, title: 'The oldest date on a building', clue: 'Check above doors and near the ground at the corners.', counts: 'The date can be read in the photo.' },
  town('halves', 30, 'A building cut in half', 'One half kept its tile roof and arches. The other half changed its mind. Look along East 3rd Avenue.', 'Both halves are in the photo, and you can see that they don’t match.'),
  town('arrow', 30, 'A colored window shaped like an arrow', 'It is part of a low brick building on the 200 block of South B Street.', 'The whole window is in the photo. If it has gone, a photo of any stained glass downtown counts.', { retired: true }),
  // Thirty points: anywhere
  { id: 'languages', pts: 30, title: 'Three languages in one photo', clue: 'Menus, shop signs and posters all count.', counts: 'You can name all three.', anywhere: true },
  { id: 'centuries', pts: 30, title: 'Three centuries in one photo', clue: 'Something from the 1800s, the 1900s and the 2000s. Trees count.', counts: 'You can make the case for all three.', anywhere: true },
  // Thirty points: compass
  { id: 'camp', pts: 30, title: 'Where a captain camped beside a creek', clue: 'It is a small park with a marker. Cross El Camino Real only at a signal.', counts: 'You can read the marker. If it has gone, a photo of the creek from the path counts.', source: 'https://www.hmdb.org/m.asp?m=18418', checked: CHECKED, at: { lat: 37.56215, lng: -122.3287 }, long: true },
  { id: 'bank', zone: 'downtown', pts: 30, title: 'A bank built in 1924 to impress you', clue: 'Classical style, on South B Street. It is on the National Register of Historic Places.', counts: 'The front of the building is in the photo, taken from the sidewalk.', source: 'https://npgallery.nps.gov/AssetDetail/7c1426df-8568-4a44-882d-aade2423d082', checked: CHECKED, at: { lat: 37.56634, lng: -122.32348 }, spot: '164 South B Street' },
];

export const MYSTERY = [
  { id: 'pumphouse', zone: 'park', pts: 50, title: 'The one building the Kohl estate left behind', clue: 'The mansion is gone. This building had a job to do with water.', counts: 'The building or its marker is in the photo, taken from the path.', source: 'https://www.hmdb.org/m.asp?m=28712', checked: CHECKED, at: { lat: 37.5606, lng: -122.32094 }, spot: 'beside the arboretum’s garden buildings, near 9th Avenue' },
  { id: 'poster', zone: 'downtown', pts: 50, title: 'Your own movie poster', clue: 'Pose for it on the car-free part of B Street, between 1st and 3rd Avenues. Agree on the title first.', counts: 'At least one of you is acting, B Street is behind you, and no strangers are the star.', source: 'https://cityofsanmateo.org/4448/B-Street-Pedestrian-Mall-Improvements', checked: CHECKED },
  { id: 'painting', zone: 'downtown', pts: 50, title: 'Become part of the painting', clue: 'A giant pattern is painted on the car-free part of B Street, between 1st and 3rd Avenues.', counts: 'One of you is posing as if you belong in the pattern.', source: 'https://cityofsanmateo.org/4689/Racial-Equity-Art-Project', checked: CHECKED },
  town('premiere', 50, 'Opening night, 1924', 'There was once a movie theater at 60 East 3rd Avenue. The sign is gone, but tonight you two are the stars.', 'You are arriving on a red carpet that isn’t there.'),
  town('mannequin', 50, 'The mannequin that moved', 'Stand beside a shop window downtown and freeze like the ones inside.', 'It takes a second look to spot the real person. Keep the staff and customers out of it.', { source: undefined, checked: undefined }),
  { id: 'statue', pts: 50, title: 'Two statues, one of them breathing', clue: 'Find any statue or sculpture and copy it. Memorials don’t count, and please don’t climb or touch.', counts: 'The pose is close enough to make you both laugh.', anywhere: true },
  { id: 'giant', pts: 50, title: 'Make one of you a giant', clue: 'One stands close, one stands far away, and the camera does the rest.', counts: 'One of you looks big enough to pick the other one up.', anywhere: true },
  { id: 'oldphoto', pts: 50, title: 'A photo from 100 years ago', clue: 'Find an old building or tree, hide everything modern, and stand very seriously.', counts: 'Nothing in the photo gives away the year, except perhaps your shoes.', anywhere: true },
];

// ---- Run: the Bay Trail between Coyote Point and Seal Point ----
const CITY = 'https://cityofsanmateo.org/577/Trails', TRAIL = 'https://accessca.org/access-california/explore/explore-detail-view/?site_id=171', WIND = 'https://untilsuburbia.com/see-which-way-the-wind-blows', COYOTE = 'https://www.smcgov.org/parks/coyote-point-recreation-area';
const AT_COYOTE = { weekday: [8, 24], weekend: [8, 24] }; // opens at 8, closes around sunset
const run = (id, pts, title, clue, counts, more = {}) => ({ id, pts, title, clue, counts, ...(more.source ? { checked: '2026-12-26' } : { anywhere: true }), ...more });

const RUN_ITEMS = [
  run('r-creek', 10, 'A bridge no car can cross', 'It takes the Bay Trail over a creek, between Ryder Park and Seal Point.', 'The bridge is in the photo. Step to the side so bikes can pass.', { source: TRAIL, not: 'coyote' }),
  run('r-spin', 10, 'Metal that moves when nobody touches it', 'Seal Point is full of sculptures that wait for the wind.', 'A wind sculpture is in the photo, taken from the path.', { source: WIND, zone: 'seal' }),
  run('r-bridge', 10, 'A bridge about seven miles long', 'It crosses the whole bay. You can see it from the trail without going near it.', 'One of you is pointing at it.', { source: TRAIL }),
  run('r-marsh', 10, 'A path on legs', 'A boardwalk at Ryder Park goes out over the marsh.', 'The boardwalk is in the photo. Stay on it, and leave the birds in peace.', { source: 'https://www.cityofsanmateo.org/3333/Ryder-Park', not: 'coyote' }),
  run('r-plane', 10, 'A plane on its way down', 'San Francisco’s airport is just up the bay.', 'The plane can be seen without zooming in on the photo.'),
  run('r-wind', 10, 'Proof that the wind is blowing', 'You can’t photograph wind. Photograph what it does.', 'Someone who wasn’t there would believe you.'),
  run('r-jump', 10, 'One of you off the ground', 'A small jump on flat ground is plenty.', 'Both feet are in the air.'),
  run('r-vanish', 10, 'A path that disappears', 'Find a place where the trail shrinks to nothing in the distance.', 'You can’t see where the trail ends.'),
  run('r-hill', 20, 'The top of a hill made of rubbish', 'Seal Point used to be a dump. Now it has one of the best views on the bay.', 'One of you is at the top with the view behind.', { source: CITY, zone: 'seal' }),
  run('r-organ', 20, 'A musical instrument for the wind', 'One of the steel sculptures at Seal Point looks like an organ.', 'You both agree which one it is.', { source: WIND, zone: 'seal' }),
  run('r-cymbals', 20, 'Cymbals for a giant', 'Look among the steel sculptures at Seal Point.', 'Both cymbals are in the photo, taken from the path.', { source: WIND, zone: 'seal' }),
  run('r-toll', 20, 'A sign about a bridge that opened in 1929', 'It stands on a hill. Read it to find out what it cost to cross with a horse.', 'You can read the sign. If it has gone, a photo of the view from that spot counts.', { source: 'https://www.hmdb.org/m.asp?m=28727', zone: 'seal', at: { lat: 37.57467, lng: -122.30062 } }),
  run('r-first', 20, 'A picture of life here before the city', 'Ryder Park has signs about the first people who lived beside this bay.', 'The picture on the sign can be seen.', { source: 'https://www.hmdb.org/m.asp?m=29549', not: 'coyote' }),
  run('r-masts', 20, 'A forest with no leaves', 'These trunks are metal, and they float. Look at Coyote Point.', 'At least ten masts are in the photo, taken from the public path.', { source: COYOTE, zone: 'coyote', hours: AT_COYOTE }),
  run('r-bark', 20, 'A tree that is losing its skin', 'A grove of eucalyptus covers the high ground at Coyote Point.', 'Peeling bark is in the photo. Look, but don’t pull.', { source: 'https://en.wikipedia.org/wiki/Coyote_Point_Recreation_Area', zone: 'coyote', hours: AT_COYOTE }),
  run('r-prom', 20, 'A bench with planes to watch', 'The beach promenade at Coyote Point has a front row view.', 'One of you is on the bench or beside it, with the bay behind.', { source: COYOTE, zone: 'coyote', hours: AT_COYOTE }),
  run('r-shadows', 20, 'Two runners made of shadow', 'You bring the runners. The sun does the rest.', 'Both shadows look like they are running.'),
  run('r-tide', 20, 'The line where the tide stopped', 'The bay leaves a mark on the shore every day. You can see it from the trail.', 'You can both point to the line. Stay on the trail.'),
  run('r-nine', 30, 'Nine wind catchers in three groups', 'They stand together at Seal Point.', 'At least one whole group of three is in the photo.', { source: WIND, zone: 'seal' }),
  run('r-pacific', 30, 'What is left of a giant amusement park', 'A hundred thousand people came here in one day in 1922. Now there is only a sign. Watch for cars in the parking area.', 'You can read the sign. If it has gone, a photo of the spot counts.', { source: 'https://www.hmdb.org/m.asp?m=28780', zone: 'coyote', hours: AT_COYOTE, at: { lat: 37.589156, lng: -122.326734 } }),
  run('r-city', 30, 'San Francisco, from the water’s edge', 'Try the flat path on the breakwater beside the marina at Coyote Point. If waves are reaching the path, swap this one.', 'The city skyline or its hills can be seen. Stay on the path, off the rocks.', { source: 'https://accessca.org/access-california/explore/explore-detail-view/?site_id=156', zone: 'coyote', hours: AT_COYOTE }),
  run('r-trio', 30, 'A plane, a bridge and the bay in one photo', 'You may need some patience for this one.', 'All three can be seen.'),
  run('r-blur', 30, 'One of you as a blur', 'Run past the camera, on a clear stretch with nobody coming.', 'The runner is blurry and the background isn’t.'),
];
const RUN_MYSTERY = [
  run('r-comet', 50, 'Ride a roller coaster that isn’t there', 'The Comet once raced along the shore at Coyote Point. Sit side by side, on a bench or on the grass, and hold on.', 'You look like you are on the big drop.', { source: 'https://www.hmdb.org/m.asp?m=28780', zone: 'coyote', hours: AT_COYOTE }),
  run('r-pose', 50, 'Become a wind sculpture', 'Pick one of the sculptures at Seal Point and copy its shape. Please don’t climb or touch.', 'You and the sculpture are both in the photo.', { source: WIND, zone: 'seal' }),
  run('r-finish', 50, 'The photo finish', 'Win an imaginary race. Find a line on the ground and give it everything.', 'It looks like a gold medal moment.'),
  run('r-word', 50, 'A word made out of people', 'Use your bodies, your shadows or your shoes as the letters.', 'A stranger could read it.'),
];

// ---- Drive: Half Moon Bay's Main Street, then Pillar Point Harbor ----
const WALK_TOUR = 'https://www.visithalfmoonbay.org/articles/historic-main-street-self-guided-walking-tour', MURALS = 'https://www.visithalfmoonbay.org/murals-and-public-art/', HARBOR = 'https://www.smharbor.com/pillar-point-harbor';
const main = (id, pts, title, clue, counts, source, more = {}) => ({ id, pts, title, clue, counts, source, checked: '2026-12-26', zone: 'main', ...more });
const dock = (id, pts, title, clue, counts, more = {}) => ({ id, pts, title, clue, counts, source: HARBOR, checked: '2026-12-26', zone: 'harbor', ...more });

const COAST_ITEMS = [
  main('c-copper', 10, 'A building wearing a copper hat', 'A store on Main Street burned down in 2003. It came back with this on top.', 'The whole hat is in the photo.', WALK_TOUR),
  main('c-pumpkin', 10, 'A pumpkin that will never rot', 'This town loves them. Look at signs, walls and doorways.', 'It isn’t a real pumpkin.', MURALS),
  main('c-yellow', 10, 'A pale yellow hotel with flower boxes', 'It has welcomed people on Main Street for over a century.', 'The flower boxes are in the photo, taken from the sidewalk.', WALK_TOUR),
  dock('c-name', 10, 'A boat with a name that makes you smile', 'Read the boats at Pillar Point Harbor.', 'The name can be read. Stay on the public pier.'),
  dock('c-bird', 10, 'A bird that thinks it owns the harbor', 'Give it plenty of space, and please don’t feed it.', 'You can both imagine what it is saying.'),
  dock('c-rope', 10, 'Rope, nets or traps in a heap', 'Working boats need a lot of gear.', 'The heap fills most of the photo. Please don’t touch.'),
  dock('c-fish', 10, 'A fish that was painted, carved or printed', 'Real ones don’t count.', 'It has at least one eye.'),
  main('c-raccoon', 20, 'A raccoon hiding in a wall', 'Look for a tile picture two floors high on Main Street, near Kelly Avenue. The raccoon is close to the pumpkin.', 'The raccoon can be seen in the photo.', MURALS),
  main('c-bell', 20, 'A bell that went to sea in a submarine', 'It is a sculpture beside City Hall, made from old parts to honor veterans. Please be respectful.', 'The whole sculpture is in the photo.', MURALS),
  main('c-feed', 20, 'A shop that has fed animals since 1911', 'It is near the north end of Main Street.', 'The shop front or its sign is in the photo.', WALK_TOUR),
  main('c-bank', 20, 'A bank that became City Hall', 'It was built in 1922 to look important.', 'The front of the building is in the photo.', WALK_TOUR),
  main('c-map', 20, 'A town map full of sea creatures', 'Look for an octopus on a wall near the visitor center.', 'The octopus and part of the map are in the photo.', MURALS),
  main('c-spain', 20, 'A sign about the man who drew these streets', 'He came from Spain, married here and built a house around 1855.', 'You can read the sign. If it has gone, a photo of the house from the sidewalk counts.', 'https://www.hmdb.org/m.asp?m=102405', { at: { lat: 37.46533, lng: -122.42913 } }),
  dock('c-memorial', 20, 'A poem for fishermen who never came home', 'This is a memorial at the harbor, so please be quiet and respectful.', 'The memorial is in the photo. If you can’t find it, a photo of the harbor from that spot counts.', { source: 'https://www.hmdb.org/m.asp?m=14249', at: { lat: 37.50283, lng: -122.48185 } }),
  dock('c-mast', 20, 'The tallest mast in the harbor', 'Pick your winner from the public pier.', 'The whole mast is in the photo.'),
  dock('c-sale', 20, 'Dinner, straight from a boat', 'Fishing boats sell their catch at the harbor. A sign with prices counts.', 'A sign or the catch is in the photo, with no strangers in it.'),
  main('c-jail', 30, 'A jail with only two cells', 'It was built in 1919, on Johnston Street, one block from Main Street.', 'The front of the jail is in the photo.', WALK_TOUR),
  main('c-first', 30, 'The county’s first concrete bridge', 'It was built in 1900 and has survived two big earthquakes. The proof is on its side wall.', 'The bridge or its plaque is in the photo, taken from the sidewalk.', 'https://www.hmdb.org/m.asp?m=10713', { at: { lat: 37.46598, lng: -122.42887 } }),
  main('c-west', 30, 'A shop front from the Old West', 'It went up in 1873, on the 500 block of Main Street.', 'The top of the front can be seen against the sky.', WALK_TOUR),
  main('c-names', 30, 'Names pressed into a sidewalk', 'Walk to the old church on Miramontes Street. The names are from 1911.', 'At least one name can be read.', WALK_TOUR),
  main('c-tiles', 30, 'A blue and white wall from Portugal, almost', 'It is painted to look like tiles, on a hall at 735 Main Street.', 'The blue and white wall is in the photo, taken from the sidewalk.', MURALS),
  dock('c-three', 30, 'A boat, a bird and a flag in one photo', 'You may need to wait for the bird.', 'All three can be seen.'),
  dock('c-steps', 30, 'Steps to a hotel that isn’t there', 'A hotel opened near the harbor in 1908 and burned down in 1954. Look for its sign at the corner of two avenues in El Granada.', 'The sign is in the photo, taken from the public side of the street.', { source: 'https://www.hmdb.org/m.asp?m=101667', long: true, at: { lat: 37.5032, lng: -122.47167 } }),
];
const COAST_MYSTERY = [
  main('c-surf', 50, 'Surf a giant wave on dry land', 'There is a painted wave on the side of a Main Street store. Your board is imaginary.', 'You look like you are riding it.', MURALS),
  main('c-duel', 50, 'A Wild West showdown', 'Face the camera like it owes you money, anywhere on Main Street.', 'Both of you, or one very serious cowboy, look ready.', WALK_TOUR),
  dock('c-captain', 50, 'Portrait of a sea captain', 'Pose with the harbor behind you. You have seen things out there.', 'You can both name the ship and the sea monster.'),
];

const pickAnywhere = (skip = []) => [...ITEMS, ...MYSTERY].filter((i) => i.anywhere && !skip.includes(i.id));
const shared = (skip) => ({ items: pickAnywhere(skip).filter((i) => i.pts < 50), mystery: pickAnywhere(skip).filter((i) => i.pts === 50) });
const forRun = shared(['older', 'door', 'match', 'languages', 'centuries', 'oldphoto']), forCoast = shared([]);

// Each kind of hunt has its own places and its own start, which is also its finish.
//   own: how far from the usual start players may put their own (straight line, metres), so the loop keeps its length.
//   pace: metres a minute for the trip back.   zones: parts of the route every hunt should visit.
//   mix: the least and most of a hunt's items from each part, as a share. Without it, at least two from each.
export const COURSES = {
  walk: { name: 'Walk', label: 'walk', start: START, limits: [120, 180, 240], about: 'About 3 miles around downtown San Mateo, with a little of Central Park.', from: 'the start, at 5th and Laurel', pace: 75, own: { max: 1600, about: 'About 3 miles to downtown San Mateo, a little of Central Park and back.' }, zones: { downtown: 'Downtown', park: 'Central Park' }, mix: { downtown: [0.5, 1], park: [0.1, 0.25] }, items: ITEMS, mystery: MYSTERY, puzzles: PUZZLES.walk, rules: [] },
  run: {
    name: 'Run', label: 'run', limits: [120, 180], pace: 110, from: 'the start, at Ryder Park',
    about: 'About 6 miles on the flat, paved Bay Trail, from Coyote Point to Seal Point. Walk any part you like.',
    start: { name: 'First residents sign, Ryder Park', detail: 'By the playground', lat: 37.5753, lng: -122.30688, map: 'https://www.google.com/maps/search/?api=1&query=37.5753,-122.30688', parking: 'Park at Ryder Park, 1801 J Hart Clinton Drive. There are restrooms there. Coyote Point charges $6 for cars, but you will arrive on foot.', source: 'https://www.hmdb.org/m.asp?m=29549' },
    own: { max: 2500, onePart: true, about: 'About 6 miles to the Bay Trail and back. To keep it that long, each run goes to Coyote Point or Seal Point, not both.', rules: ['On foot, cross Highway 101 by the Monte Diablo Avenue footbridge. Don’t use the freeway ramps.', 'Never cross the train tracks except at a street crossing or underpass.'] },
    zones: { coyote: 'Coyote Point', seal: 'Seal Point' },
    rules: ['Keep right and look behind you before you stop. Bikes use this trail too.', 'There is little shade, so bring water and a layer for the wind.', 'Very high tides can flood parts of the trail this winter. If there is water on the path, turn around.', 'Coyote Point opens at 8 AM and closes around sunset. Part of it is fenced off for building work.'],
    items: [...RUN_ITEMS, ...forRun.items], mystery: [...RUN_MYSTERY, ...forRun.mystery], puzzles: PUZZLES.run,
  },
  coast: {
    name: 'Drive', label: 'drive', limits: [120, 180], pace: 75, drive: true, from: 'the start, on Main Street',
    about: 'Half Moon Bay’s Main Street and Pillar Point Harbor, about 10 to 15 minutes apart by car. Getting to the start takes about 30 minutes from San Mateo, and longer when Highway 92 is busy.',
    start: { name: 'Corner of Main and Mill', detail: 'Half Moon Bay', lat: 37.46465, lng: -122.42913, map: 'https://www.google.com/maps/search/?api=1&query=Main+St+%26+Mill+St%2C+Half+Moon+Bay%2C+CA', parking: 'Try the big parking lot at Johnston and Mill Streets, one block away. Main Street has a 2 hour limit. Check the signs in case that has changed.', source: 'https://www.hmdb.org/m.asp?m=10715' },
    zones: { main: 'Main Street', harbor: 'Harbor' },
    rules: ['The driver never touches the phone. The passenger runs the hunt.', 'Drive at a normal speed. The clock has spare time for traffic and parking, and no photo is worth rushing for.', 'At the harbor, stay on the pier and paved paths. Keep off the rocks and away from the waves.'],
    items: [...COAST_ITEMS, ...forCoast.items], mystery: [...COAST_MYSTERY, ...forCoast.mystery], puzzles: PUZZLES.coast,
  },
};

export const ALL = Object.fromEntries(Object.values(COURSES).flatMap((c) => [...c.items, ...c.mystery, ...c.puzzles]).map((i) => [i.id, i]));
