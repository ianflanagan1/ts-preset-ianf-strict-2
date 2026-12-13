// @ts-check
// The dependency rules every project on the preset is held to. The preset's analyze task passes this file to
// dependency-cruiser with --config, so a project has no config of its own.
//
// ts-ianf-strict-baseline's rules for each role, which tell a role by its directory, aren't adopted yet: they wait for
// a check that tells a declaration's role from its code.

/** @type {import('dependency-cruiser').IConfiguration} */
export default {
  forbidden: [
    {
      name: 'no-container',
      comment: 'The entrypoint constructs each adapter and orchestrator and passes it in, with no dependency-injection container.',
      severity: 'error',
      from: {},
      to: { path: '(^|node_modules/)(inversify|tsyringe|typedi|awilix|injection-js|brandi|@needle-di/core)(/|$)' },
    },
    {
      name: 'no-circular',
      severity: 'error',
      from: {},
      to: { circular: true },
    },
  ],
  options: {
    doNotFollow: { path: 'node_modules' },
    // node_modules is not followed, but not excluded either: excluding it drops each edge into it, so no-container
    // would never see an import of a container.
    exclude: { path: ['(^|/)\\.devbox/', '(^|/)cache/', '(^|/)dist/', '(^|/)coverage/'] },
    tsPreCompilationDeps: true,
    enhancedResolveOptions: { exportsFields: ['exports'], conditionNames: ['import', 'default'], extensions: ['.ts', '.js'] },
  },
};
