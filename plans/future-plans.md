# Future plans

a list of next potential steps i want to include, some rely on it being in wordpress, some can be built before hand.

# Order
- config editor (complete)
- config editor v2 (complete)
- concrete5 ideas (complete)
- end to end tests (complete)
- full code audit (complete)
- lost data interface (complete)
- wordpress intergrations (complete)
- fix config editor pro (complete)
- put live preview in free version (complete)
- live preview mk2 (complete)
- branding (complete)
- UX cleanup (complete)
- marketplace guidelines review
- starter kit (complete)
- monetization/distrubution
- merketing site
- marketplace submission
- marketing activities

## Basic field types (complete)
- number
- password
- range
- textarea
- url
- button group (variant on radio buttons or checkboxes)
- checkboxes
- radio buttons
- select
- switch
- color picker
- calendar picker
- time picker
- calendar/time picker
- date range calendar picker
- icon picker

## More complicated field types (complete)
- block padding adjustments by breakpoint (relies on tabs layout)
- link (label, is external, url: (page, anchor, file, freetext))
- address (auto complete with google places api, current location autocomplete)
- google map pin selector

## block padding adjustment  (complete)
plan for there to be a tab for this option, to adjust some settings for the component like background color, padding etc.

## Relies on wordpress field types (complete)
- file
- gallery
- image
- oEmbed
- wysiwyg
- post object
- taxonomy
- user
- menu selector

## Layout options (complete)
- tabs (top level on component)
- conditional fields, based on the value of one field another field will show or hide

## Yaml schema for each field type (complete)
we need to have a yaml schema for each field type so we can know what options are avaible to use.
YAML intellisense/LSP
Config linting

## Do a full E2E tests (complete)
run the e2e testing skill and try and catch any issues that might be hidden.

## performance ideas (complete)
we split fields into always include, and selectivly include. Meaning if the field is asked to be rendered we dynamically load that javascript in using a dynamic import and code splitting. This should reduce the overall bundle size.
Another idea is to have feature flags that allow us to select what goes into a build or not. This allows us to also in the future create different versions, a free option or a premium option. As well as controlling what fields belong to which CMS provider.

## intergrate with the theme (complete)
get the config loader working with the theme setup i have planned
get 5 reflow blocks working with the intended planned setup, so it can be a basis for more blocks in the future.
CLI scaffolding tool for components and content types

## undo/redo stack (complete)
add ability to have a stack of history so we can undo and redo
this is then used to run the live preview, so we can selectivly replace sections based on updates.

## live preview mode (complete)
have a way to pull in a live preview of the site while you edit, having a per component update system

## Sections selector is a field (complete)
have it so section selector is a field type (top level only) of fields on a content type
add in the idea of sections outside of the selector that are there by default (maybe not in accordions)
this can be used for page settings etc. 
This i see and a prerequesite for the config builder which is a later spec. As well as the potential to build out other plugins.

## A config builder (complete)
using the current app, create a way to create and edit post type yaml, and component yaml
Field dependency graph visualization — with showWhen conditions getting complex, a visual map showing which fields depend on which could help config authors debug logic. Could live in the dev harness

## Config builder v2 (complete)
current the config builder is using select dropdown to choose field types, we should move to using the section modal to select the field types instead allowing us to have icon, title, tag and description to help findability, proving better ux.

## improve component select view with description and a screenshot of the block (complete)
can use the agent-browser to help do this, using the preview view create for the live preview mode

## Ai Skills
help create the templates for live preview
help create the config for sections and config templates

## ideas from concrete cms (complete)
clip board copy between pages per user - add tab to add block popup for clip board
global sections - stored in a new table edited on a plugin page - see a readonly version on pages, forced to edit on global edit page.
default template content
tracking where sections have been used, so if you update or make changes to a section you know it's fallout.

## complex wordpress fields
- image crop selector (crop selector by breakpoint)
- custom map with pin selector (relies on conditional fields)

### image crop selector
will need to look into how wordpress handles images, if i need to create my own solution for this or not.
Might need to create another plugin to handle the image optimisation for this crop data. Whith the potential to have it on server with different image libraries, or off server using different third party providers. But initially just using on server php libraries.

### Custom Map with pin selector
relies on a cms image selector to fill out the map
uses leaflet.js for the map, where we hide the world map and place an image over the top allowing for custom pin markers. Might research if there is a better solution for this though.

## Api form fields
Fields that pass an api end point for search/list selection
like an abstraction of the post-object or menu type
allowing for easy creation of form elements for custom intergrations

## wordpress plugin intergrations (complete)
shortcode functionality
yoast integration
make wordpress fields dynamic, like post-object is currently static in config when we should be pulling this with a fetch or it being passed in as another data source.

## ACF to config
create a way to convert ACF into yaml configs

## more fields
code/embed field
gradient picker
video compound block
fluid clamp compound type for spacing
matrix/table

## more features
Field-level diffing — show what changed between saves, useful for revision history - unsure how possible this is
rest api to pull configs for other services
keyboard shortcuts

## monetization/distrubution
setup for plugin marketplace, free version and premium
white label option for agencies
look at using freemius for permium version
need to create a release pipeline, which interacts with wordpress svn and freemius which is a zip

## Live preview mk 2 (compelete)
after a theme has been setup, make sure there is an init function that that we can pass fragments of html to init. like it defaults to docuemnt if nothing is passed. And everything pulls from that context passed instead of global scope.

## update visuals and add expand to full screen
I want to try branding the look and feel up a bit so it feels like it belongs to the plugin and my brand.
I want to update the UX a bit to make things more visually clear
I want the option to full screen this so it goes ontop of the wordpress interface.

## review plugin on marketplace guidlines
if i want to put this on the wordpress marketplace i need to review the guidelines and make any changes so it can pass the review process.

## Lost data interface (complete)
create an interface to interact with lost data, so you can see it and remove it if you want.
add to config to allow for specified actions to happen with lost data, like if there is a field name change we can specify the old field and the new field name to allow for a swap over. Want to handle when we swap names around.
the lost data config can be a history of changes as well so it can be kept around.

## fix config editor (complete)
during the wordpress intergration spec it came up that we don't have premium config yamls for the config editor. We need to figure out what are missing and add them to the config editor and alter our e2e tests with them.

## starter kit
create a basic theme to document usage of the plugin, with basic sections.
like a hero, content image 5050, cta

## branding exercise (complete)
in a new project create a branding/business strat skills
create a branding doc/business doc
for use in styling up the app a bit more, helps with white label offering later
and for creating marketing site and marketing activities

## UX run through
after we've branded, we should go through a UX improvement exercise as some elements and interfaces. Espcially on the admin side feel a bit clunky.
adding descriptions/onboarding to the admin pages as they are lacking the care to users at the moment.
