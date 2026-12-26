// The hunt collection. Every place lists where its details came from and when they were checked.
// Checks use published sources, not site visits.
//   at: a compass item. The app gives a direction and distance instead of telling you where it is.
//   anywhere: can be done wherever you are.   long: a detour, left out of 2 hour hunts.
export const START = {
  name: 'Corner of 5th and Laurel',
  detail: 'Central Park, San Mateo',
  lat: 37.5628, lng: -122.3222,
  map: 'https://www.google.com/maps/search/?api=1&query=E+5th+Ave+%26+Laurel+Ave%2C+San+Mateo%2C+CA',
  parking: 'The Tennis Court Garage on 5th Avenue costs $0.75 an hour. City garages are free on Sundays.',
  source: 'https://www.cityofsanmateo.org/4123',
};
const CHECKED = '2026-12-25';
const GARDEN = { weekday: [10, 16], weekend: [11, 16], closed: ['12-25'] }; // Japanese Garden, 24 hour San Mateo time

export const ITEMS = [
  // Ten points: places
  { id: 'giraffe', pts: 10, title: 'A giraffe made of copper', clue: 'He has been smiling at this corner of the park since 1978.', counts: 'His whole neck and head are in the photo.', source: 'https://en.wikipedia.org/wiki/Central_Park_(San_Mateo)', checked: CHECKED },
  { id: 'pagoda', pts: 10, title: 'A stone pagoda with five levels', clue: 'Look inside the Japanese Garden in Central Park. Dogs are not allowed in.', counts: 'All five levels are in the photo, taken from the garden path.', source: 'https://cityofsanmateo.org/index.aspx?NID=3319', checked: CHECKED, hours: GARDEN },
  { id: 'koi', pts: 10, title: 'A fish the color of a sunset', clue: 'They glide around the pond in the Japanese Garden. Dogs are not allowed in.', counts: 'At least one orange, red or gold fish can be seen. Please don’t feed them.', source: 'https://cityofsanmateo.org/index.aspx?NID=3319', checked: CHECKED, hours: GARDEN },
  { id: 'gazebo', pts: 10, title: 'Where people say “I do” among the roses', clue: 'Look for a small gazebo in Central Park.', counts: 'The whole gazebo is in the photo. If there is a wedding, admire it from far away and swap this one.', source: 'https://en.wikipedia.org/wiki/Central_Park_(San_Mateo)', checked: CHECKED },
  { id: 'grandstand', pts: 10, title: 'A ball field that opened in 1922', clue: 'It has its own grandstand, in the western corner of Central Park.', counts: 'The grandstand or scoreboard is in the photo, taken from outside the fence.', source: 'https://en.wikipedia.org/wiki/Central_Park_(San_Mateo)', checked: CHECKED },
  { id: 'diagonal', pts: 10, title: 'A crossing you can walk diagonally', clue: 'All the cars stop at once. Look along B Street downtown.', counts: 'The corner is in the photo, taken from the sidewalk and not from the road.', source: 'https://cityofsanmateo.org/4448/B-Street-Pedestrian-Mall-Improvements', checked: CHECKED },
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
  { id: 'dog', pts: 20, title: 'A metal dog standing guard', clue: 'He is older than the park. Look near the 9th Avenue entrance.', counts: 'The whole dog is in the photo.', source: 'https://sanmateoarboretum.org/central-park/', checked: CHECKED },
  { id: 'roof', pts: 20, title: 'A sport played on a roof', clue: 'Cars sleep underneath it, on the 5th Avenue side of the park.', counts: 'The photo shows the courts or their fence, with the garage below. Take it from the ground or the public stairs.', source: 'https://en.wikipedia.org/wiki/Central_Park_(San_Mateo)', checked: CHECKED },
  { id: 'carving', pts: 20, title: 'Four women carved in wood above a door', clue: 'They have watched people post their letters on South Ellsworth Avenue since the 1930s.', counts: 'All four women are in the photo, taken from the sidewalk.', source: 'https://livingnewdeal.org/projects/post-office-wood-carving-san-mateo-ca/', checked: CHECKED },
  { id: 'crest', pts: 20, title: 'A face, figure or crest above a shopfront', clue: 'Downtown rewards people who look up.', counts: 'It is above street level and part of the building.', source: 'https://www.smdailyjournal.com/news/local/san-mateo-downtown-historic-walking-tours-highlight-architecture/article_13c1f1f4-46be-47cc-9035-0f6ba92d259d.html', checked: CHECKED },
  { id: 'tree', pts: 20, title: 'The tallest tree in Central Park', clue: 'Some of these trees are over 100 years old. Pick your winner.', counts: 'The whole tree is in the photo, with one of you beside it for scale.', source: 'https://en.wikipedia.org/wiki/San_Mateo_Arboretum', checked: CHECKED },
  { id: 'fence', pts: 20, title: 'A rich family’s iron and stone fence', clue: 'It once ran around a whole estate. Look along the El Camino Real side, from inside the park.', counts: 'The ironwork is in the photo. Stay on the park side, away from the traffic.', source: 'https://sanmateoarboretum.org/central-park/', checked: CHECKED },
  { id: 'ponies', pts: 20, title: 'A shed where ponies once lived', clue: 'It is left over from the old estate, near the rose garden.', counts: 'The shed is in the photo, taken from the path.', source: 'https://sanmateoarboretum.org/central-park/', checked: CHECKED },
  // Twenty points: anywhere
  { id: 'rainbow', pts: 20, title: 'Every color of the rainbow in one photo', clue: 'Red, orange, yellow, green, blue and purple.', counts: 'You can point to all six.', anywhere: true },
  { id: 'match', pts: 20, title: 'One of you matching a wall', clue: 'Match the color or the pattern of what you are wearing.', counts: 'From ten steps away, you nearly disappear.', anywhere: true },
  // Twenty points: compass
  { id: 'phone', pts: 20, title: 'A plaque about a telephone from 1883', clue: 'It is downtown, on a busy old corner.', counts: 'You can read the plaque. If it has gone, a photo of the two street names on the corner counts.', source: 'https://www.hmdb.org/m.asp?m=29548', checked: CHECKED, at: { lat: 37.56645, lng: -122.32327 } },
  { id: 'broke', pts: 20, title: 'A plaque that says “Go For Broke”', clue: 'It remembers the 442nd Japanese American Combat Team. This is a memorial, so please be respectful.', counts: 'You can read the words. If it has gone, a photo of the spot counts.', source: 'https://www.hmdb.org/m.asp?m=29186', checked: CHECKED, at: { lat: 37.5616, lng: -122.32147 } },
  { id: 'peace', pts: 20, title: 'A tree planted in 1923, with its own plaque', clue: 'It was planted for people who served in the First World War. Please be respectful.', counts: 'The plaque is in the photo. If it has gone, a photo of the spot counts.', source: 'https://www.hmdb.org/m.asp?m=29181', checked: CHECKED, at: { lat: 37.56095, lng: -122.32232 } },
  { id: 'hotel', pts: 20, title: 'A 1906 hotel with eight-sided windows', clue: 'Three floors of pale brick on 2nd Avenue, with four windows that stick out.', counts: 'Two or more of the windows are in the photo, taken from the sidewalk.', source: 'https://theclio.com/entry/185357', checked: CHECKED, at: { lat: 37.5661, lng: -122.3239 } },
  // Thirty points: places
  { id: 'poppy', pts: 30, title: 'Seven steel panels that become one flower', clue: 'It only works from one spot in Central Park. Try the flagpole. This is a memorial, so please be quiet and respectful.', counts: 'The panels line up into a single poppy.', source: 'https://cityofsanmateo.org/4522/About-the-Memorial', checked: CHECKED },
  { id: 'jail', pts: 30, title: 'The City Hall that once had a jail', clue: 'It opened in 1914 on South B Street, south of 2nd Avenue. The old cell is in the basement, so the outside is all you need.', counts: 'The front of the building is in the photo, taken from the sidewalk.', source: 'https://www.smdailyjournal.com/news/local/san-mateo-downtown-historic-walking-tours-highlight-architecture/article_13c1f1f4-46be-47cc-9035-0f6ba92d259d.html', checked: CHECKED },
  { id: 'grand', pts: 30, title: 'The grand hotel that opened in 1927', clue: 'Eight floors on East 3rd Avenue. Now it is full of people starting companies.', counts: 'You can count all eight floors, from the sidewalk.', source: 'https://www.smdailyjournal.com/news/local/benjamin-franklin-was-san-mateos-biggest-hotel/article_aeefd0f3-2558-50fd-a3bc-57a417e55f8c.html', checked: CHECKED },
  { id: 'date', pts: 30, title: 'The oldest date on a building', clue: 'Check above doors and near the ground at the corners.', counts: 'The date can be read in the photo.' },
  // Thirty points: anywhere
  { id: 'languages', pts: 30, title: 'Three languages in one photo', clue: 'Menus, shop signs and posters all count.', counts: 'You can name all three.', anywhere: true },
  { id: 'centuries', pts: 30, title: 'Three centuries in one photo', clue: 'Something from the 1800s, the 1900s and the 2000s. Trees count.', counts: 'You can make the case for all three.', anywhere: true },
  // Thirty points: compass
  { id: 'camp', pts: 30, title: 'Where a captain camped beside a creek', clue: 'It is a small park with a marker. Cross El Camino Real only at a signal.', counts: 'You can read the marker. If it has gone, a photo of the creek from the path counts.', source: 'https://www.hmdb.org/m.asp?m=18418', checked: CHECKED, at: { lat: 37.56215, lng: -122.3287 }, long: true },
  { id: 'bank', pts: 30, title: 'A bank built in 1924 to impress you', clue: 'Classical style, on South B Street. It is on the National Register of Historic Places.', counts: 'The front of the building is in the photo, taken from the sidewalk.', source: 'https://npgallery.nps.gov/AssetDetail/7c1426df-8568-4a44-882d-aade2423d082', checked: CHECKED, at: { lat: 37.5667, lng: -122.3233 } },
];

export const MYSTERY = [
  { id: 'pumphouse', pts: 50, title: 'The one building the Kohl estate left behind', clue: 'The mansion is gone. This building had a job to do with water.', counts: 'The building or its marker is in the photo, taken from the path.', source: 'https://www.hmdb.org/m.asp?m=28712', checked: CHECKED, at: { lat: 37.56078, lng: -122.32103 } },
  { id: 'poster', pts: 50, title: 'Your own movie poster', clue: 'Pose for it on the car-free part of B Street, between 1st and 3rd Avenues. Agree on the title first.', counts: 'At least one of you is acting, B Street is behind you, and no strangers are the star.', source: 'https://cityofsanmateo.org/4448/B-Street-Pedestrian-Mall-Improvements', checked: CHECKED },
  { id: 'painting', pts: 50, title: 'Become part of the painting', clue: 'A giant pattern is painted on the car-free part of B Street, between 1st and 3rd Avenues.', counts: 'One of you is posing as if you belong in the pattern.', source: 'https://cityofsanmateo.org/4689/Racial-Equity-Art-Project', checked: CHECKED },
  { id: 'statue', pts: 50, title: 'Two statues, one of them breathing', clue: 'Find any statue or sculpture and copy it. Memorials don’t count, and please don’t climb or touch.', counts: 'The pose is close enough to make you both laugh.', anywhere: true },
  { id: 'giant', pts: 50, title: 'Make one of you a giant', clue: 'One stands close, one stands far away, and the camera does the rest.', counts: 'One of you looks big enough to pick the other one up.', anywhere: true },
  { id: 'oldphoto', pts: 50, title: 'A photo from 100 years ago', clue: 'Find an old building or tree, hide everything modern, and stand very seriously.', counts: 'Nothing in the photo gives away the year, except perhaps your shoes.', anywhere: true },
];

export const ALL = Object.fromEntries([...ITEMS, ...MYSTERY].map((i) => [i.id, i]));
