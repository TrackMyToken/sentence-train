/** Every fixed thing Owl says. scripts/voice.ts records all of these plus every sentence and word in the course. */
export const L = {
  start: "Let's start!",
  story: 'Story time! Watch and listen.',
  storyAgain: 'Do you want to watch it again?',
  echo: 'Listen, then say it after me.',
  yourTurn: 'Your turn!',
  together: 'Now together!',
  chant: "Chant time! Clap and say it with me!",
  chantAgain: 'Again, faster!',
  find: 'Find the picture!',
  train: 'Listen, then put the words on the train.',
  silly: 'Is Hoot right, or is it silly?',
  sillyFix: 'That was silly! Let me fix it.',
  isTrue: 'Yes, that is true!',
  talk: 'Look at the picture. Tell me!',
  talkHelp: 'Say it with me.',
  notThat: 'Not that one. Listen again.',
  tryAgain: 'Try again!',
  findWord: 'Find this word:',
  /** the first page of a lesson shows what comes today; the first times Hoot goes through all of it */
  hello: 'Hello! Look what comes today!',
  way: { old: 'First, we remember!', story: 'Then comes a story!', firstStory: 'First comes a story!', games: 'Then we play games!', magic: 'Then come the magic words!', talk: 'And then, you talk!' },
  helloAgain: 'Hello! First, we remember!',
  /** he does nothing on a page where only the big button goes on */
  tapStart: 'Tap the big button, and let’s go!',
  /** behind the "?" there is only something to read */
  grownUp: 'This page is for a grown-up! Tap the green button!',
  /** after that, before the words of today */
  fresh: 'And now, something new!',
  /** the same on a review day */
  known: 'Look! You can say all this!',
  reward: 'You did it! Here is a new sticker for your book!',
  great: 'Great listening!',
  welcome: 'Hello! I am Hoot. Tap the big button to play!',
  welcomeBack: 'Welcome back! Ready for today?',
  allDone: 'All done for today! See you tomorrow!',
  /** the last page of a lesson */
  atHome: 'Your magic words today:',
  sayAtHome: 'Say them at home, too!',
  /** the first time these rows stand on the start page */
  rowWords: 'Look! Your magic words! Tap one, and say it!',
  rowFriends: 'Look! Your friends are here! Tap one, and talk!',
};

export const PRAISE = ['Yes!', 'Super!', 'Well done!', 'Brilliant!', 'You got it!', 'Wow!', 'Great job!', 'Amazing!', 'Fantastic!', 'Yes, perfect!'];
export const CHEER = ['Good try!', 'Almost!', 'Nearly there!'];
/** Hoot in the magic words scenes. He always says first what comes: the first time, or on a later day */
export const SPELL = {
  new: 'Magic words! Say them, and something happens!',
  again: 'Do you remember the magic words?',
  /** after Leo has shown it */
  you: 'Now you!',
  /** once more in the same story */
  more: 'And again!',
  /** when everybody says something else */
  open: 'Listen to Leo! Then tell me about you!',
};
