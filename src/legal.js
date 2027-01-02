import c from './config';
export const privacy = { title: 'Privacy Policy', sections: [
  ['What we store', `Your Discord user ID, the server and channel IDs, the class details you add (subject, day, time, room and reminder settings), your timezone, and the location of each server's music panel.`],
  ['Website login', 'If you log in on the website with Discord, we receive your user ID and name to show the player and accept song requests. The login token is kept in your browser tab, and the bot holds it briefly in memory to verify you.'],
  ['Moderation records', 'Warnings given by server moderators are saved with the server ID, member ID, reason and date.'],
  ['Study tools', 'To-do tasks and exam names and dates you save are stored with your user ID until you remove them or ask us to delete them.'],
  ['Server list', 'When you log in on the website, we read the list of servers you are in to show the ones with a music panel. We do not save it to our database.'],
  ['Audio server', 'Playback is handled by a Lavalink audio server, which may be run by a third party. It receives song searches and the voice connection details needed to play audio.'],
  ['Profiles', 'The bio, birthday, pronouns, school, color and badges on your profile are stored with your user ID. Other users can see them with the profile command.'],
  ['Playback', 'Song queues, requester names and 24/7 channel settings are saved so music can resume after a restart.'],
  ['Messages', `If text commands are on, ${c.name} receives messages in channels it can see so it can find commands. It does not save ordinary chat messages. Details you type in a class command, such as subject, day, time, room and reminder settings, are saved in our database. Ticket conversations are private threads stored by Discord.`],
  ['How we use it', 'Only to run the features you ask for, such as playing music and sending class reminders. We do not sell your data or use it for advertising.'],
  ['Other services', 'The bot runs through Discord. Song searches and links are sent to the music source, such as SoundCloud, to play audio. Error logs may be kept to fix problems.'],
  ['How long we keep it', 'Class entries stay until you remove them with /class remove, or the bot is removed from that server. Your timezone stays until you ask us to delete it.'],
  ['Your choices', `You can view and remove classes with the bot. To get a copy of your data or have all of it deleted, email ${c.email}.`],
  ['Changes', 'We may update this policy. The date at the top shows the latest version.'],
]};
export const terms = { title: 'Terms of Service', sections: [
  ['Using the bot', `By adding or using ${c.name}, you agree to these terms. You must also follow Discord's Terms of Service and Community Guidelines, and meet Discord's minimum age.`],
  ['Acceptable use', 'Do not spam, abuse, attack or try to break the bot. Do not use it to harass people or to share unlawful content.'],
  ['Music', 'Only play content you are allowed to play. Music comes from third-party services and may become unavailable.'],
  ['Reminders', 'Reminders can be late or fail, for example during downtime or when DMs are closed. Do not rely on them as your only alert for exams or classes.'],
  ['Availability', 'The bot is provided as is, without warranty. Features may change or stop. As far as the law allows, we are not liable for loss from using it.'],
  ['Ending access', 'We may block users or servers that break these terms. You can stop at any time by removing the bot.'],
  ['Contact', `${c.name} is run by ${c.owner}. Questions: ${c.email}.`],
]};
