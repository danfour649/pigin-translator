# Site languages and dark mode: drafts and plan

Status: **not built yet.** No page uses this text. It is a draft for the
language dropdown (English, Naijá, Yorùbá) and the dark theme.

**A fluent speaker needs to review the Naijá and Yorùbá below before it ships.**
It is a machine draft. Some words were checked against published Yorùbá and
Naijá text on jw.org: microphone is *makirofóònù* (*gbohùngbohùn* is used there
for a loudspeaker), download is *wa … jáde*, share is *fi ránṣẹ́*, copy is
*ṣe ẹ̀dà*, website is *ìkànnì*. *Aṣàwákiri* (browser) is Microsoft's term; jw.org
just writes "browser". The rest is unchecked.

`{label}` is a language name, `{t}` a phrase, `{m}` a model, `{p}` a provider,
`{v}` a voice. Long English is shortened here; the code has the full text.

## Plan

- Pages move to `app/[lang]/` with `en`, `pcm` and `yo`, all static. Addresses:
  `/`, `/pcm`, `/yo`, and the same three for `/embed`. `next.config.ts` maps `/`
  to English in `beforeFiles`, or to the language in the `pigin-lang` cookie.
- The dropdown is a native `<select>`. Changing it swaps the text in place and
  updates the cookie, `<html lang>`, the title and the address, with no page
  load, so typed text and the session list survive.
- Text lives in `lib/i18n/{en,pcm,yo}.ts`, typed so a missing string fails the
  build. Stored messages become functions, so they change language too.
- Update `lib/analytics.ts` (it keeps only `/`), the sitemap, the README ("There
  is no language switch.") and the tests that read `app/layout.tsx`.
- Dark mode is `data-theme="dark"` on `<html>`, set by an inline script before
  paint from `localStorage["pigin.theme"]`, else from the system setting.
- Dark colours: flag green `#008751` stays for filled buttons. Page about
  `#06150e`, bands about `#005a38`, text `#f1faf5`, soft text `#a9c9b9`, green
  text `#5fd6a3`, lines `#1f4a35`, alerts `#ffb4a8`. Contrast is still to check.
- Phones get a slim green strip on top with links, language and theme. Wide
  screens put the two controls in the right green band.

## Header and footer

| English | Naijá | Yorùbá |
| --- | --- | --- |
| Pigin — English to Naijá and Yorùbá | Pigin — Turn English to Naijá and Yorùbá | Pigin — Láti Gẹ̀ẹ́sì sí Naijá àti Yorùbá |
| (description) | Turn English to Nigerian Pidgin (Naijá) and Yorùbá. Type am or use microphone, then hear how e dey sound. | Túmọ̀ Gẹ̀ẹ́sì sí Pidgin Nàìjíríà (Naijá) àti Yorùbá. Kọ ọ́ tàbí lo makirofóònù, kí o sì gbọ́ ohùn rẹ̀. |
| Saved / Tones | Saved / Tones | Ìpamọ́ / Àmì ohùn |
| Voices and privacy | Voice and privacy | Ohùn àti ìsọfúnni rẹ |
| Site language | Language for this site | Èdè ìkànnì yìí |
| Dark mode | Dark mode | Ìrísí dúdú |
| Computer translation. Ask a fluent speaker… | Na computer translate am. If the matter important, ask person wey sabi the language well. | Kọ̀ǹpútà ló ṣe ìtumọ̀ yìí. Bí ọ̀rọ̀ bá ṣe pàtàkì, béèrè lọ́wọ́ ẹni tó gbọ́ èdè náà dáadáa. |
| By Crustacean Software | Na Crustacean Software make am | Láti ọwọ́ Crustacean Software |
| Open the full site | Open the full site | Ṣí ìkànnì kíkún |

## English box

| English | Naijá | Yorùbá |
| --- | --- | --- |
| Say it in / English. | Talk am / for English. | Sọ ọ́ ní / Gẹ̀ẹ́sì. |
| Listening for English… | Pigin dey listen for English… | Pigin ń tẹ́tí sí Gẹ̀ẹ́sì rẹ… |
| Type it, or tap the microphone | Type am, or touch the microphone | Kọ ọ́ síbí, tàbí kí o tẹ makirofóònù |
| Type it here | Type am here | Kọ ọ́ síbí |
| Clear | Clear am | Pa á rẹ́ |
| Ctrl or ⌘ + Enter to translate | Press Ctrl or ⌘ + Enter to translate am | Ctrl tàbí ⌘ + Enter láti túmọ̀ rẹ̀ |
| Example phrases | Examples wey you fit try | Àwọn àpẹẹrẹ gbólóhùn |
| Start / Stop microphone | On / Off microphone | Tan / Pa makirofóònù |
| This browser cannot use the microphone | This browser no fit use microphone | Aṣàwákiri yìí kò lè lo makirofóònù |
| Translate / Translating… | Translate am / E dey translate… | Túmọ̀ rẹ̀ / Ó ń túmọ̀ rẹ̀… |
| Save this translation / Translation saved | Save this translation / E don save | Fi ìtumọ̀ yìí pamọ́ / A ti fi ìtumọ̀ yìí pamọ́ |
| Save / Saved | Save am / E don save | Fi pamọ́ / Ó ti wà nípamọ́ |
| Saved in this browser | E don save for this browser | Ó ti wà nípamọ́ nínú aṣàwákiri yìí |
| New phrase | Try another one | Gbólóhùn tuntun |
| Translation model | Model wey go translate am | Àwòṣe ìtumọ̀ |
| Speech speed | How fast e go talk | Ìwọ̀n ìyára ohùn |
| This session | Wetin you don translate | Ohun tí o ti túmọ̀ |
| No {label} text was saved. | {label} text no dey here. | Kò sí ọ̀rọ̀ {label} tí a fi pamọ́. |
| Flagship. Newest OpenAI. Selected by default. | The main one. Newest from OpenAI. Na this one e dey start with. | Olórí gbogbo wọn. Tuntun jùlọ láti OpenAI. Òun ni a ti yàn fún ọ. |
| Newer. Faster, cheaper. | Newer. E fast pass, e cheap pass. | Tuntun sí i. Ó yára jù, owó rẹ̀ sì kéré jù. |
| Paid. / Free | No be free one. / Free one | Kì í ṣe ọ̀fẹ́. / Ọ̀fẹ́ ni |

## Results and practice

| English | Naijá | Yorùbá |
| --- | --- | --- |
| Nigerian Pidgin | Pidgin wey Naija people dey talk | Èdè Pidgin ti Nàìjíríà |
| Yoruba, tone marks included | Yoruba, with the tone marks | Yorùbá, pẹ̀lú àmì ohùn rẹ̀ |
| For “{t}” | This one na for “{t}” | Fún “{t}” |
| Try again | Try am again | Tún gbìyànjú |
| Speak / Stop | Talk am / Stop am | Sọ ọ́ / Dá a dúró |
| Learn / Learn {label} pronunciation | Learn am / Learn how to talk {label} | Kọ́ ọ / Kọ́ bí a ṣe ń pe ọ̀rọ̀ {label} |
| Replay | Play am again | Tún un gbọ́ |
| Copy / Copied | Copy am / E don copy | Ṣe ẹ̀dà rẹ̀ / A ti ṣe ẹ̀dà rẹ̀ |
| Download {label} audio | Download {label} audio | Wa ohùn {label} jáde |
| Share {label} audio | Share {label} audio | Fi ohùn {label} ránṣẹ́ |
| Download the MP3 to send it… | Download the MP3 make you send am for WhatsApp or Messages. | Wa MP3 náà jáde kí o lè fi ránṣẹ́ lórí WhatsApp tàbí Messages. |
| Your correction | Na you correct am | Àtúnṣe rẹ |
| Translated by {m} via {p} | Na {m} translate am through {p} | {m} ló túmọ̀ rẹ̀ nípasẹ̀ {p} |
| Speaking with {v}. / Spoken with {v}. | Na {v} dey talk. / Na {v} talk am. | {v} ló ń sọ̀rọ̀. / {v} ló sọ ọ́. |
| Play / Pause the recording | Play the recording / Pause am small | Gbọ́ ohùn náà / Dá ohùn náà dúró ná |
| Word by word / Stop words | Word by word / Stop am | Ọ̀rọ̀ kọ̀ọ̀kan / Dá a dúró |
| Back 5 seconds / Loop | Go back 5 seconds / Repeat am | Padà sẹ́yìn ní ìṣẹ́jú àáyá 5 / Léraléra |

## Saved translations

| English | Naijá | Yorùbá |
| --- | --- | --- |
| Saved translations | Translations wey you save | Àwọn ìtumọ̀ tí o fi pamọ́ |
| Nothing saved yet… | You never save anything. Touch the bookmark wey dey near “Translate am” make you keep translation here. | O kò tíì fi nǹkan kan pamọ́. Tẹ àmì ìpamọ́ tó wà lẹ́gbẹ̀ẹ́ “Túmọ̀ rẹ̀” láti fi ìtumọ̀ pamọ́ síbí. |
| Removed “{t}” / Undo | “{t}” don comot / Bring am back | A ti yọ “{t}” kúrò / Dá a padà |
| Corrected {label} / What was wrong | {label} wey you correct / Wetin dey wrong | Àtúnṣe {label} / Ohun tí kò tọ́ |
| Save correction / Cancel | Save the correction / Cancel | Fi àtúnṣe pamọ́ / Fagi lé e |
| Open and listen | Open and hear am | Ṣí i kí o sì gbọ́ ọ |
| Add / Edit correction | Correct am / Change the correction | Ṣe àtúnṣe / Yí àtúnṣe padà |
| Remove | Comot am | Yọ ọ́ kúrò |

## Tones

| English | Naijá | Yorùbá |
| --- | --- | --- |
| Same letters. / Four words. | Na the same letters. / But four words. | Lẹ́tà kan náà. / Ọ̀rọ̀ mẹ́rin. |
| Every Yorùbá syllable is high, middle or low… | Every Yorùbá syllable dey high, middle or low. If you change the tone, you don talk another thing be that. Na why Pigin dey write the marks and make you hear them. | Gbogbo sílébù Yorùbá ló ní ohùn òkè, àárín tàbí ìsàlẹ̀. Bí o bá yí ohùn padà, o ti sọ nǹkan mìíràn nìyẹn. Ìdí nìyí tí Pigin fi ń kọ àmì ohùn, tó sì jẹ́ kí o gbọ́ wọn. |
| husband / hoe / vehicle / spear | husband / hoe / motor / spear | ọkọ ìyàwó / irinṣẹ́ àgbẹ̀ / ohun ìrìnnà / ohun ìjà |
| Slow it down… | Slow am down. Play any translation for three-quarter or half speed. The voice no go change, so the tones go still correct. | Dín ìyára rẹ̀ kù. Gbọ́ ìtumọ̀ èyíkéyìí ní ìdá mẹ́ta nínú mẹ́rin ìyára rẹ̀ tàbí ní ìdajì. Ohùn kì í yí padà, nítorí náà àmì ohùn á ṣì tọ̀nà. |
| Word by word… | Open “Learn am” make you hear each word alone, with small time for you to talk am back. | Ṣí “Kọ́ ọ” láti gbọ́ ọ̀rọ̀ kọ̀ọ̀kan lọ́tọ̀, pẹ̀lú ìdánudúró díẹ̀ kí o lè tún un sọ. |
| Loop it… | Make the sentence dey repeat, go back five seconds, and practise with the voice as many times as you like. | Tún gbólóhùn kan gbọ́ léraléra, padà sẹ́yìn ní ìṣẹ́jú àáyá márùn-ún, kí o sì máa sọ ọ́ tẹ̀ lé ohùn náà ní iye ìgbà tí o bá fẹ́. |

## Voices and privacy

| Part | Naijá | Yorùbá |
| --- | --- | --- |
| Microphone | Na your browser dey turn wetin you talk to text. Pigin no dey ever receive the audio. Chrome and Edge fit listen. Safari no dey fit most times, Firefox na sometimes, and iPhone na the one wey hard pass. | Aṣàwákiri (browser) rẹ ló ń sọ ọ̀rọ̀ ẹnu rẹ di ọ̀rọ̀ kíkọ. Pigin kì í gba ohùn rẹ rárá. Chrome àti Edge lè gbọ́ ọ. Safari kì í sábà lè ṣe é, ti Firefox yàtọ̀ síra, iPhone ló sì ní ìdíwọ́ jùlọ. |
| Speaking | “Talk am” dey use cloud voice for each language when e dey, and “Play am again” go play the same recording. You fit download that MP3 for WhatsApp or Messages. If cloud voice no dey, na your browser go talk. Browser no too dey get Yorùbá voice, so the tones no go correct, and no recording go dey to download. | “Sọ ọ́” ń lo ohùn orí íńtánẹ́ẹ̀tì fún èdè kọ̀ọ̀kan nígbà tó bá wà, “Tún un gbọ́” sì máa ń gbé ohùn kan náà jáde. O lè wa MP3 náà jáde fún WhatsApp tàbí Messages. Bí kò bá sí ohùn orí íńtánẹ́ẹ̀tì, aṣàwákiri rẹ ni yóò sọ ọ́. Aṣàwákiri kì í sábà ní ohùn Yorùbá, nítorí náà àwọn ohùn rẹ̀ kò ní tọ̀nà, kò sì ní sí ohùn tí o lè wà jáde. |
| What you save | Translations and corrections wey you save dey inside this browser. When you save one, e no dey send anything go anywhere. If you open am and press “Talk am” or “Try am again”, the text go travel the same way new translation dey take travel. | Inú aṣàwákiri yìí ni àwọn ìtumọ̀ àti àtúnṣe tí o fi pamọ́ máa ń wà. Fífi wọ́n pamọ́ kì í fi ohunkóhun ránṣẹ́ síbikíbi. Bí o bá ṣí ọ̀kan tí o sì tẹ “Sọ ọ́” tàbí “Tún gbìyànjú”, a ó fi ọ̀rọ̀ rẹ̀ ránṣẹ́ gẹ́gẹ́ bí a ṣe ń ṣe fún ìtumọ̀ tuntun. |

## Messages when something goes wrong

| When | Naijá | Yorùbá |
| --- | --- | --- |
| Microphone already in use | The microphone don dey work already. Off am, then try again. | Makirofóònù ti ń ṣiṣẹ́ tẹ́lẹ̀. Pa á, kí o sì tún gbìyànjú. |
| Microphone blocked | The browser block the microphone. Allow am for the browser, then try again. | A dí makirofóònù lọ́wọ́. Gbà á láyè nínú aṣàwákiri, kí o sì tún gbìyànjú. |
| No microphone / it stopped | We no see any microphone. / The microphone just stop by itself. Try am again. | A kò rí makirofóònù kankan. / Makirofóònù dúró lójijì. Tún gbìyànjú. |
| Opened from the home screen | Pigin no fit hear your voice for here. If you open Pigin from your home screen, open am for browser instead. | A kò lè gbọ́ ọ̀rọ̀ rẹ níbí. Bí o bá ṣí Pigin láti ojú fóònù rẹ, ṣí i nínú aṣàwákiri dípò bẹ́ẹ̀. |
| Copy blocked | The browser no gree make we copy am. | Aṣàwákiri kò gbà kí a ṣe ẹ̀dà rẹ̀. |
| No Yorùbá voice | This browser no get Yorùbá voice, so na another voice go talk am and the tones no go correct. | Aṣàwákiri yìí kò ní ohùn Yorùbá, nítorí náà ohùn mìíràn ló ń sọ ọ́, àwọn ohùn rẹ̀ kò sì ní tọ̀nà. |
| Getting the voice / it did not start | The voice dey come… / The voice no start, so e no talk anything. You fit still download the recording. | Ohùn ń bọ̀… / Ohùn náà kò bẹ̀rẹ̀, nítorí náà a kò sọ nǹkan kan. O ṣì lè wa ohùn náà jáde. |
| No audio file / cloud limit | No be cloud voice talk am, so audio file no dey to save. / The cloud voice don reach e limit for now. Try am again later. | A kò lo ohùn orí íńtánẹ́ẹ̀tì, nítorí náà kò sí fáìlì ohùn láti fi pamọ́. / Ohùn orí íńtánẹ́ẹ̀tì ti dé ìwọ̀n tí a lè lò ní báyìí. Tún gbìyànjú tó bá yá. |
| Offline / no answer | We no fit reach Pigin. Check your network, then try again. / The translation no come back. Try am again. | A kò lè dé ọ̀dọ̀ Pigin. Yẹ íńtánẹ́ẹ̀tì rẹ wò, kí o sì tún gbìyànjú. / Ìtumọ̀ náà kò padà wá. Tún gbìyànjú. |
| Model failed / empty | {m} no fit translate am. / {m} bring empty translation. | {m} kò lè túmọ̀ rẹ̀. / {m} kò dá ìtumọ̀ kankan padà. |
