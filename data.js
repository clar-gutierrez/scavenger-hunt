// The hunt collection. Every place lists where its details came from and when they were checked.
// Checks use published sources, not site visits.
export const START = {
  name: 'Central Park, corner of 5th and Laurel, San Mateo',
  lat: 37.5628, lng: -122.3222,
  parking: 'The Tennis Court Garage on 5th Avenue costs $0.75 an hour. City garages are free on Sundays.',
  source: 'https://www.cityofsanmateo.org/4123',
};
const CHECKED = '2026-12-25';
const WIKI = 'https://en.wikipedia.org/wiki/Central_Park_(San_Mateo)';

// hours: [open, close] in 24 hour San Mateo time. tip: extra help shown on the item.
export const ITEMS = [
  { id: 'giraffe', pts: 10, title: 'A giraffe made of copper', clue: 'He has been smiling at this corner of the park since 1978.', counts: 'His whole neck and head are in the photo.', source: WIKI, checked: CHECKED },
  { id: 'pagoda', pts: 10, title: 'A stone pagoda with five levels', clue: 'Look inside the Japanese Garden in Central Park. Dogs are not allowed in.', counts: 'All five levels are in the photo, taken from the garden path.', hours: { weekday: [10, 16], weekend: [11, 16], closed: ['12-25'] }, source: 'https://cityofsanmateo.org/index.aspx?NID=3319', checked: CHECKED },
  { id: 'shadow', pts: 10, title: 'A shadow that looks like an animal', clue: 'Anything can cast it, including the two of you.', counts: 'You both agree on which animal it is.' },
  { id: 'reflection', pts: 10, title: 'Both of you in one reflection', clue: 'A window, a puddle, something shiny. No mirrors from a bag.', counts: 'You can both be seen, and no strangers are in the shot.' },
  { id: 'dog', pts: 20, title: 'A metal dog standing guard', clue: 'He is older than the park. Look near the 9th Avenue entrance.', counts: 'The whole dog is in the photo.', source: 'https://sanmateoarboretum.org/central-park/', checked: CHECKED },
  { id: 'roof', pts: 20, title: 'A sport played on a roof', clue: 'Cars sleep underneath it, on the 5th Avenue side of the park.', counts: 'The photo shows the courts or their fence, with the garage below. Take it from the ground or the public stairs.', source: WIKI, checked: CHECKED },
  { id: 'carving', pts: 20, title: 'Four women carved in wood above a door', clue: 'They have watched people post their letters on South Ellsworth Avenue since the 1930s.', counts: 'All four women are in the photo, taken from the sidewalk.', source: 'https://livingnewdeal.org/projects/post-office-wood-carving-san-mateo-ca/', checked: CHECKED },
  { id: 'phone', pts: 20, title: 'A plaque about a telephone from 1883', clue: 'Find your own way downtown to a busy old corner.', counts: 'You can read the plaque. If it has gone, a photo of the two street names on the corner counts.', at: { lat: 37.56645, lng: -122.32327 }, source: 'https://www.hmdb.org/m.asp?m=29548', checked: CHECKED },
  { id: 'poppy', pts: 30, title: 'Seven steel panels that become one flower', clue: 'It only works from one spot in Central Park. Try the flagpole. This is a memorial, so please be quiet and respectful.', counts: 'The panels line up into a single poppy.', source: 'https://cityofsanmateo.org/4522/About-the-Memorial', checked: CHECKED },
  { id: 'camp', pts: 30, title: 'Where a captain camped beside a creek', clue: 'Find your own way to a small park and its marker. Cross El Camino Real only at a signal.', counts: 'You can read the marker. If it has gone, a photo of the creek from the path counts.', at: { lat: 37.56215, lng: -122.3287 }, source: 'https://www.hmdb.org/m.asp?m=18418', checked: CHECKED },
];

export const MYSTERY = [
  { id: 'pumphouse', pts: 50, after: 4, title: 'The one building the Kohl estate left behind', clue: 'The mansion is gone. This building had a job to do with water.', counts: 'The building or its marker is in the photo, taken from the path.', at: { lat: 37.56078, lng: -122.32103 }, source: 'https://www.hmdb.org/m.asp?m=28712', checked: CHECKED },
  { id: 'poster', pts: 50, after: 7, title: 'Your own movie poster', clue: 'Pose for it on the car-free part of B Street, between 1st and 3rd Avenues. Agree on the title first.', counts: 'At least one of you is acting, B Street is behind you, and no strangers are the star.', source: 'https://cityofsanmateo.org/4448/B-Street-Pedestrian-Mall-Improvements', checked: CHECKED },
];

// Used for swaps, for places that are closed today, and to replace things you found on an earlier hunt.
export const SPARES = [
  { id: 'older', pts: 10, title: 'Something older than both of you added together', clue: 'You need a date or a good argument.', counts: 'You both believe it.' },
  { id: 'door', pts: 10, title: 'A front door in a color you love', clue: 'Shops count. Stay on the sidewalk.', counts: 'The door fills most of the photo and nobody is in the doorway.' },
  { id: 'letters', pts: 10, title: 'The first letters of both your names', clue: 'Signs, branches, cracks in the ground. Letters can be found or imagined.', counts: 'Both letters are in one photo.' },
  { id: 'crest', pts: 20, title: 'A face, figure or crest above a shopfront', clue: 'Downtown rewards people who look up.', counts: 'It is above street level and part of the building.', source: 'https://www.smdailyjournal.com/news/local/san-mateo-downtown-historic-walking-tours-highlight-architecture/article_13c1f1f4-46be-47cc-9035-0f6ba92d259d.html', checked: CHECKED },
  { id: 'tree', pts: 20, title: 'The tallest tree in Central Park', clue: 'Some of these trees are over 100 years old. Pick your winner.', counts: 'The whole tree is in the photo, with one of you beside it for scale.', source: 'https://en.wikipedia.org/wiki/San_Mateo_Arboretum', checked: CHECKED },
  { id: 'bank', pts: 30, title: 'A bank built in 1924 to impress you', clue: 'Classical style, on South B Street. It is on the National Register of Historic Places.', counts: 'The front of the building is in the photo, taken from the sidewalk.', source: 'https://npgallery.nps.gov/AssetDetail/7c1426df-8568-4a44-882d-aade2423d082', checked: CHECKED },
  { id: 'jail', pts: 30, title: 'The City Hall that once had a jail', clue: 'It opened in 1914 on South B Street, south of 2nd Avenue. The old cell is in the basement, so the outside is all you need.', counts: 'The front of the building is in the photo, taken from the sidewalk.', source: 'https://www.smdailyjournal.com/news/local/san-mateo-downtown-historic-walking-tours-highlight-architecture/article_13c1f1f4-46be-47cc-9035-0f6ba92d259d.html', checked: CHECKED },
];

// A 2 hour hunt leaves these out: one is the longest detour, the other keeps the list short.
export const SKIP_IN_2_HOURS = ['camp', 'roof'];
export const ALL = Object.fromEntries([...ITEMS, ...MYSTERY, ...SPARES].map((i) => [i.id, i]));
