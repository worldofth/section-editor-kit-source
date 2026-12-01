// @ts-nocheck
// DRIFT-GUARD-BEGIN
// Byte-identical copy of docs-site/src/lib/analytics/posthog-snippet.ts (this file in marketing-site/src/lib/analytics/posthog-snippet.ts),
// apart from this block. Edit both copies together, then re-run the cmp in the gl-4-3 handoff.
// This module's own comments describe the marketing mount (components/Analytics.astro, data attributes); the docs site mounts it from docs-site/src/components/Head.astro with constants from docs-site/src/config/plugin.ts.
// DRIFT-GUARD-END
//
// Vendored PostHog browser bootstrap ("the array.js loader snippet"),
// expanded from the minified form PostHog documents for pages that install
// it by pasting a snippet rather than via `npm install posthog-js`
// (https://posthog.com/docs/libraries/js, "JavaScript web" > install
// section). This is the lightweight-loader choice recorded in the ms-7-1
// generator handoff: no posthog-js npm dependency is added to package.json;
// this ~1KB stub installs `window.posthog`, and calling `.init()` on it both
// injects the real library from PostHog's CDN (`${api_host}/static/array.js`,
// swapped to the `-assets` subdomain) AND queues the `init` call for the real
// library to replay once it loads - PostHog's own mechanism, not
// reimplemented here.
//
// This file is deliberately exempt from type-checking (`@ts-nocheck`):
// it is third-party bootstrap logic transcribed line-for-line from PostHog's
// own snippet (unminified for readability, logic unchanged - the queuing
// contract via the `_i` array and the per-method proxy list is exactly
// PostHog's, not a trimmed-down reimplementation, because a real array.js
// bundle loaded later expects precisely this stub shape to replay queued
// calls against). Every first-party file in this directory stays fully
// type-checked; only this vendored boundary opts out, and callers only ever
// touch it through the typed `PostHogClient` interface in `./types.ts`.
//
// The one deliberate change from PostHog's documented snippet: `token` and
// `config` are not hardcoded here - the real init() call (with this
// project's cookieless config) lives in `index.ts`, so every privacy-posture
// decision stays in first-party, type-checked, reviewable code.
export function bootstrapPostHog() {
  (function (t, e) {
    var o, n, p, r;
    if (!e.__SV) {
      window.posthog = e;
      e._i = [];
      e.init = function (token, config, name) {
        function createMethod(target, method) {
          var parts = method.split('.');
          if (parts.length === 2) {
            target = target[parts[0]];
            method = parts[1];
          }
          target[method] = function () {
            target.push([method].concat(Array.prototype.slice.call(arguments, 0)));
          };
        }

        p = t.createElement('script');
        p.type = 'text/javascript';
        p.crossOrigin = 'anonymous';
        p.async = true;
        p.src = config.api_host.replace('.i.posthog.com', '-assets.i.posthog.com') + '/static/array.js';
        r = t.getElementsByTagName('script')[0];
        r.parentNode.insertBefore(p, r);

        var instance = e;
        if (name !== undefined) {
          instance = e[name] = [];
        } else {
          name = 'posthog';
        }
        instance.people = instance.people || [];
        instance.toString = function (full) {
          var label = 'posthog';
          if (name !== 'posthog') label += '.' + name;
          if (!full) label += ' (stub)';
          return label;
        };
        instance.people.toString = function () {
          return instance.toString(true) + '.people (stub)';
        };

        o = (
          'init capture register register_once register_for_session unregister ' +
          'unregister_for_session getFeatureFlag getFeatureFlagResult isFeatureEnabled ' +
          'reloadFeatureFlags updateEarlyAccessFeatureEnrollment getEarlyAccessFeatures on ' +
          'onFeatureFlags onSessionId getSurveys getActiveMatchingSurveys renderSurvey ' +
          'canRenderSurvey getNextSurveyStep identify setPersonProperties group resetGroups ' +
          'setPersonPropertiesForFlags resetPersonPropertiesForFlags setGroupPropertiesForFlags ' +
          'resetGroupPropertiesForFlags reset get_distinct_id getGroups get_session_id ' +
          'get_session_replay_url alias set_config startSessionRecording stopSessionRecording ' +
          'sessionRecordingStarted captureException loadToolbar get_property getSessionProperty ' +
          'createPersonProfile opt_in_capturing opt_out_capturing has_opted_in_capturing ' +
          'has_opted_out_capturing clear_opt_in_out_capturing debug'
        ).split(' ');
        for (n = 0; n < o.length; n++) {
          createMethod(instance, o[n]);
        }

        e._i.push([token, config, name]);
      };
      e.__SV = 1;
    }
  })(document, window.posthog || []);
}
