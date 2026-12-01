#!/usr/bin/env node
import { readFileSync as Xe, existsSync as Me, mkdirSync as to, writeFileSync as Qr, readdirSync as Es } from "node:fs";
import { dirname as no, resolve as me, relative as $s, join as Ss } from "node:path";
import { styleText as te, stripVTControlCharacters as Ps } from "node:util";
import be from "node:process";
import * as As from "node:readline";
import { AsyncLocalStorage as Rs, AsyncResource as Kt } from "node:async_hooks";
import ks from "stream";
import Os from "tty";
const Cs = (e, r, t) => {
  const n = e[r];
  return n ? typeof n == "function" ? n() : Promise.resolve(n) : new Promise((i, o) => {
    (typeof queueMicrotask == "function" ? queueMicrotask : setTimeout)(o.bind(null, /* @__PURE__ */ new Error("Unknown variable dynamic import: " + r + (r.split("/").length !== t ? ". Note that variables only represent file names one level deep." : ""))));
  });
};
function zt(e) {
  return e && e.__esModule && Object.prototype.hasOwnProperty.call(e, "default") ? e.default : e;
}
var dr = { exports: {} }, yt = {}, Se = {}, De = {}, vt = {}, _t = {}, wt = {}, fn;
function Xr() {
  return fn || (fn = 1, (function(e) {
    Object.defineProperty(e, "__esModule", { value: !0 }), e.regexpCode = e.getEsmExportName = e.getProperty = e.safeStringify = e.stringify = e.strConcat = e.addCodeArg = e.str = e._ = e.nil = e._Code = e.Name = e.IDENTIFIER = e._CodeOrName = void 0;
    class r {
    }
    e._CodeOrName = r, e.IDENTIFIER = /^[a-z$_][a-z$_0-9]*$/i;
    class t extends r {
      constructor(l) {
        if (super(), !e.IDENTIFIER.test(l))
          throw new Error("CodeGen: name must be a valid identifier");
        this.str = l;
      }
      toString() {
        return this.str;
      }
      emptyStr() {
        return !1;
      }
      get names() {
        return { [this.str]: 1 };
      }
    }
    e.Name = t;
    class n extends r {
      constructor(l) {
        super(), this._items = typeof l == "string" ? [l] : l;
      }
      toString() {
        return this.str;
      }
      emptyStr() {
        if (this._items.length > 1)
          return !1;
        const l = this._items[0];
        return l === "" || l === '""';
      }
      get str() {
        var l;
        return (l = this._str) !== null && l !== void 0 ? l : this._str = this._items.reduce((m, $) => `${m}${$}`, "");
      }
      get names() {
        var l;
        return (l = this._names) !== null && l !== void 0 ? l : this._names = this._items.reduce((m, $) => ($ instanceof t && (m[$.str] = (m[$.str] || 0) + 1), m), {});
      }
    }
    e._Code = n, e.nil = new n("");
    function i(h, ...l) {
      const m = [h[0]];
      let $ = 0;
      for (; $ < l.length; )
        a(m, l[$]), m.push(h[++$]);
      return new n(m);
    }
    e._ = i;
    const o = new n("+");
    function s(h, ...l) {
      const m = [y(h[0])];
      let $ = 0;
      for (; $ < l.length; )
        m.push(o), a(m, l[$]), m.push(o, y(h[++$]));
      return c(m), new n(m);
    }
    e.str = s;
    function a(h, l) {
      l instanceof n ? h.push(...l._items) : l instanceof t ? h.push(l) : h.push(v(l));
    }
    e.addCodeArg = a;
    function c(h) {
      let l = 1;
      for (; l < h.length - 1; ) {
        if (h[l] === o) {
          const m = d(h[l - 1], h[l + 1]);
          if (m !== void 0) {
            h.splice(l - 1, 3, m);
            continue;
          }
          h[l++] = "+";
        }
        l++;
      }
    }
    function d(h, l) {
      if (l === '""')
        return h;
      if (h === '""')
        return l;
      if (typeof h == "string")
        return l instanceof t || h[h.length - 1] !== '"' ? void 0 : typeof l != "string" ? `${h.slice(0, -1)}${l}"` : l[0] === '"' ? h.slice(0, -1) + l.slice(1) : void 0;
      if (typeof l == "string" && l[0] === '"' && !(h instanceof t))
        return `"${h}${l.slice(1)}`;
    }
    function g(h, l) {
      return l.emptyStr() ? h : h.emptyStr() ? l : s`${h}${l}`;
    }
    e.strConcat = g;
    function v(h) {
      return typeof h == "number" || typeof h == "boolean" || h === null ? h : y(Array.isArray(h) ? h.join(",") : h);
    }
    function p(h) {
      return new n(y(h));
    }
    e.stringify = p;
    function y(h) {
      return JSON.stringify(h).replace(/\u2028/g, "\\u2028").replace(/\u2029/g, "\\u2029");
    }
    e.safeStringify = y;
    function _(h) {
      return typeof h == "string" && e.IDENTIFIER.test(h) ? new n(`.${h}`) : i`[${h}]`;
    }
    e.getProperty = _;
    function w(h) {
      if (typeof h == "string" && e.IDENTIFIER.test(h))
        return new n(`${h}`);
      throw new Error(`CodeGen: invalid export name: ${h}, use explicit $id name mapping`);
    }
    e.getEsmExportName = w;
    function u(h) {
      return new n(h.toString());
    }
    e.regexpCode = u;
  })(wt)), wt;
}
var bt = {}, dn;
function hn() {
  return dn || (dn = 1, (function(e) {
    Object.defineProperty(e, "__esModule", { value: !0 }), e.ValueScope = e.ValueScopeName = e.Scope = e.varKinds = e.UsedValueState = void 0;
    const r = /* @__PURE__ */ Xr();
    class t extends Error {
      constructor(d) {
        super(`CodeGen: "code" for ${d} not defined`), this.value = d.value;
      }
    }
    var n;
    (function(c) {
      c[c.Started = 0] = "Started", c[c.Completed = 1] = "Completed";
    })(n || (e.UsedValueState = n = {})), e.varKinds = {
      const: new r.Name("const"),
      let: new r.Name("let"),
      var: new r.Name("var")
    };
    class i {
      constructor({ prefixes: d, parent: g } = {}) {
        this._names = {}, this._prefixes = d, this._parent = g;
      }
      toName(d) {
        return d instanceof r.Name ? d : this.name(d);
      }
      name(d) {
        return new r.Name(this._newName(d));
      }
      _newName(d) {
        const g = this._names[d] || this._nameGroup(d);
        return `${d}${g.index++}`;
      }
      _nameGroup(d) {
        var g, v;
        if (!((v = (g = this._parent) === null || g === void 0 ? void 0 : g._prefixes) === null || v === void 0) && v.has(d) || this._prefixes && !this._prefixes.has(d))
          throw new Error(`CodeGen: prefix "${d}" is not allowed in this scope`);
        return this._names[d] = { prefix: d, index: 0 };
      }
    }
    e.Scope = i;
    class o extends r.Name {
      constructor(d, g) {
        super(g), this.prefix = d;
      }
      setValue(d, { property: g, itemIndex: v }) {
        this.value = d, this.scopePath = (0, r._)`.${new r.Name(g)}[${v}]`;
      }
    }
    e.ValueScopeName = o;
    const s = (0, r._)`\n`;
    class a extends i {
      constructor(d) {
        super(d), this._values = {}, this._scope = d.scope, this.opts = { ...d, _n: d.lines ? s : r.nil };
      }
      get() {
        return this._scope;
      }
      name(d) {
        return new o(d, this._newName(d));
      }
      value(d, g) {
        var v;
        if (g.ref === void 0)
          throw new Error("CodeGen: ref must be passed in value");
        const p = this.toName(d), { prefix: y } = p, _ = (v = g.key) !== null && v !== void 0 ? v : g.ref;
        let w = this._values[y];
        if (w) {
          const l = w.get(_);
          if (l)
            return l;
        } else
          w = this._values[y] = /* @__PURE__ */ new Map();
        w.set(_, p);
        const u = this._scope[y] || (this._scope[y] = []), h = u.length;
        return u[h] = g.ref, p.setValue(g, { property: y, itemIndex: h }), p;
      }
      getValue(d, g) {
        const v = this._values[d];
        if (v)
          return v.get(g);
      }
      scopeRefs(d, g = this._values) {
        return this._reduceValues(g, (v) => {
          if (v.scopePath === void 0)
            throw new Error(`CodeGen: name "${v}" has no value`);
          return (0, r._)`${d}${v.scopePath}`;
        });
      }
      scopeCode(d = this._values, g, v) {
        return this._reduceValues(d, (p) => {
          if (p.value === void 0)
            throw new Error(`CodeGen: name "${p}" has no value`);
          return p.value.code;
        }, g, v);
      }
      _reduceValues(d, g, v = {}, p) {
        let y = r.nil;
        for (const _ in d) {
          const w = d[_];
          if (!w)
            continue;
          const u = v[_] = v[_] || /* @__PURE__ */ new Map();
          w.forEach((h) => {
            if (u.has(h))
              return;
            u.set(h, n.Started);
            let l = g(h);
            if (l) {
              const m = this.opts.es5 ? e.varKinds.var : e.varKinds.const;
              y = (0, r._)`${y}${m} ${h} = ${l};${this.opts._n}`;
            } else if (l = p?.(h))
              y = (0, r._)`${y}${l}${this.opts._n}`;
            else
              throw new t(h);
            u.set(h, n.Completed);
          });
        }
        return y;
      }
    }
    e.ValueScope = a;
  })(bt)), bt;
}
var pn;
function W() {
  return pn || (pn = 1, (function(e) {
    Object.defineProperty(e, "__esModule", { value: !0 }), e.or = e.and = e.not = e.CodeGen = e.operators = e.varKinds = e.ValueScopeName = e.ValueScope = e.Scope = e.Name = e.regexpCode = e.stringify = e.getProperty = e.nil = e.strConcat = e.str = e._ = void 0;
    const r = /* @__PURE__ */ Xr(), t = /* @__PURE__ */ hn();
    var n = /* @__PURE__ */ Xr();
    Object.defineProperty(e, "_", { enumerable: !0, get: function() {
      return n._;
    } }), Object.defineProperty(e, "str", { enumerable: !0, get: function() {
      return n.str;
    } }), Object.defineProperty(e, "strConcat", { enumerable: !0, get: function() {
      return n.strConcat;
    } }), Object.defineProperty(e, "nil", { enumerable: !0, get: function() {
      return n.nil;
    } }), Object.defineProperty(e, "getProperty", { enumerable: !0, get: function() {
      return n.getProperty;
    } }), Object.defineProperty(e, "stringify", { enumerable: !0, get: function() {
      return n.stringify;
    } }), Object.defineProperty(e, "regexpCode", { enumerable: !0, get: function() {
      return n.regexpCode;
    } }), Object.defineProperty(e, "Name", { enumerable: !0, get: function() {
      return n.Name;
    } });
    var i = /* @__PURE__ */ hn();
    Object.defineProperty(e, "Scope", { enumerable: !0, get: function() {
      return i.Scope;
    } }), Object.defineProperty(e, "ValueScope", { enumerable: !0, get: function() {
      return i.ValueScope;
    } }), Object.defineProperty(e, "ValueScopeName", { enumerable: !0, get: function() {
      return i.ValueScopeName;
    } }), Object.defineProperty(e, "varKinds", { enumerable: !0, get: function() {
      return i.varKinds;
    } }), e.operators = {
      GT: new r._Code(">"),
      GTE: new r._Code(">="),
      LT: new r._Code("<"),
      LTE: new r._Code("<="),
      EQ: new r._Code("==="),
      NEQ: new r._Code("!=="),
      NOT: new r._Code("!"),
      OR: new r._Code("||"),
      AND: new r._Code("&&"),
      ADD: new r._Code("+")
    };
    class o {
      optimizeNodes() {
        return this;
      }
      optimizeNames(b, P) {
        return this;
      }
    }
    class s extends o {
      constructor(b, P, N) {
        super(), this.varKind = b, this.name = P, this.rhs = N;
      }
      render({ es5: b, _n: P }) {
        const N = b ? t.varKinds.var : this.varKind, M = this.rhs === void 0 ? "" : ` = ${this.rhs}`;
        return `${N} ${this.name}${M};` + P;
      }
      optimizeNames(b, P) {
        if (b[this.name.str])
          return this.rhs && (this.rhs = K(this.rhs, b, P)), this;
      }
      get names() {
        return this.rhs instanceof r._CodeOrName ? this.rhs.names : {};
      }
    }
    class a extends o {
      constructor(b, P, N) {
        super(), this.lhs = b, this.rhs = P, this.sideEffects = N;
      }
      render({ _n: b }) {
        return `${this.lhs} = ${this.rhs};` + b;
      }
      optimizeNames(b, P) {
        if (!(this.lhs instanceof r.Name && !b[this.lhs.str] && !this.sideEffects))
          return this.rhs = K(this.rhs, b, P), this;
      }
      get names() {
        const b = this.lhs instanceof r.Name ? {} : { ...this.lhs.names };
        return H(b, this.rhs);
      }
    }
    class c extends a {
      constructor(b, P, N, M) {
        super(b, N, M), this.op = P;
      }
      render({ _n: b }) {
        return `${this.lhs} ${this.op}= ${this.rhs};` + b;
      }
    }
    class d extends o {
      constructor(b) {
        super(), this.label = b, this.names = {};
      }
      render({ _n: b }) {
        return `${this.label}:` + b;
      }
    }
    class g extends o {
      constructor(b) {
        super(), this.label = b, this.names = {};
      }
      render({ _n: b }) {
        return `break${this.label ? ` ${this.label}` : ""};` + b;
      }
    }
    class v extends o {
      constructor(b) {
        super(), this.error = b;
      }
      render({ _n: b }) {
        return `throw ${this.error};` + b;
      }
      get names() {
        return this.error.names;
      }
    }
    class p extends o {
      constructor(b) {
        super(), this.code = b;
      }
      render({ _n: b }) {
        return `${this.code};` + b;
      }
      optimizeNodes() {
        return `${this.code}` ? this : void 0;
      }
      optimizeNames(b, P) {
        return this.code = K(this.code, b, P), this;
      }
      get names() {
        return this.code instanceof r._CodeOrName ? this.code.names : {};
      }
    }
    class y extends o {
      constructor(b = []) {
        super(), this.nodes = b;
      }
      render(b) {
        return this.nodes.reduce((P, N) => P + N.render(b), "");
      }
      optimizeNodes() {
        const { nodes: b } = this;
        let P = b.length;
        for (; P--; ) {
          const N = b[P].optimizeNodes();
          Array.isArray(N) ? b.splice(P, 1, ...N) : N ? b[P] = N : b.splice(P, 1);
        }
        return b.length > 0 ? this : void 0;
      }
      optimizeNames(b, P) {
        const { nodes: N } = this;
        let M = N.length;
        for (; M--; ) {
          const B = N[M];
          B.optimizeNames(b, P) || (ee(b, B.names), N.splice(M, 1));
        }
        return N.length > 0 ? this : void 0;
      }
      get names() {
        return this.nodes.reduce((b, P) => q(b, P.names), {});
      }
    }
    class _ extends y {
      render(b) {
        return "{" + b._n + super.render(b) + "}" + b._n;
      }
    }
    class w extends y {
    }
    class u extends _ {
    }
    u.kind = "else";
    class h extends _ {
      constructor(b, P) {
        super(P), this.condition = b;
      }
      render(b) {
        let P = `if(${this.condition})` + super.render(b);
        return this.else && (P += "else " + this.else.render(b)), P;
      }
      optimizeNodes() {
        super.optimizeNodes();
        const b = this.condition;
        if (b === !0)
          return this.nodes;
        let P = this.else;
        if (P) {
          const N = P.optimizeNodes();
          P = this.else = Array.isArray(N) ? new u(N) : N;
        }
        if (P)
          return b === !1 ? P instanceof h ? P : P.nodes : this.nodes.length ? this : new h(ge(b), P instanceof h ? [P] : P.nodes);
        if (!(b === !1 || !this.nodes.length))
          return this;
      }
      optimizeNames(b, P) {
        var N;
        if (this.else = (N = this.else) === null || N === void 0 ? void 0 : N.optimizeNames(b, P), !!(super.optimizeNames(b, P) || this.else))
          return this.condition = K(this.condition, b, P), this;
      }
      get names() {
        const b = super.names;
        return H(b, this.condition), this.else && q(b, this.else.names), b;
      }
    }
    h.kind = "if";
    class l extends _ {
    }
    l.kind = "for";
    class m extends l {
      constructor(b) {
        super(), this.iteration = b;
      }
      render(b) {
        return `for(${this.iteration})` + super.render(b);
      }
      optimizeNames(b, P) {
        if (super.optimizeNames(b, P))
          return this.iteration = K(this.iteration, b, P), this;
      }
      get names() {
        return q(super.names, this.iteration.names);
      }
    }
    class $ extends l {
      constructor(b, P, N, M) {
        super(), this.varKind = b, this.name = P, this.from = N, this.to = M;
      }
      render(b) {
        const P = b.es5 ? t.varKinds.var : this.varKind, { name: N, from: M, to: B } = this;
        return `for(${P} ${N}=${M}; ${N}<${B}; ${N}++)` + super.render(b);
      }
      get names() {
        const b = H(super.names, this.from);
        return H(b, this.to);
      }
    }
    class f extends l {
      constructor(b, P, N, M) {
        super(), this.loop = b, this.varKind = P, this.name = N, this.iterable = M;
      }
      render(b) {
        return `for(${this.varKind} ${this.name} ${this.loop} ${this.iterable})` + super.render(b);
      }
      optimizeNames(b, P) {
        if (super.optimizeNames(b, P))
          return this.iterable = K(this.iterable, b, P), this;
      }
      get names() {
        return q(super.names, this.iterable.names);
      }
    }
    class E extends _ {
      constructor(b, P, N) {
        super(), this.name = b, this.args = P, this.async = N;
      }
      render(b) {
        return `${this.async ? "async " : ""}function ${this.name}(${this.args})` + super.render(b);
      }
    }
    E.kind = "func";
    class S extends y {
      render(b) {
        return "return " + super.render(b);
      }
    }
    S.kind = "return";
    class C extends _ {
      render(b) {
        let P = "try" + super.render(b);
        return this.catch && (P += this.catch.render(b)), this.finally && (P += this.finally.render(b)), P;
      }
      optimizeNodes() {
        var b, P;
        return super.optimizeNodes(), (b = this.catch) === null || b === void 0 || b.optimizeNodes(), (P = this.finally) === null || P === void 0 || P.optimizeNodes(), this;
      }
      optimizeNames(b, P) {
        var N, M;
        return super.optimizeNames(b, P), (N = this.catch) === null || N === void 0 || N.optimizeNames(b, P), (M = this.finally) === null || M === void 0 || M.optimizeNames(b, P), this;
      }
      get names() {
        const b = super.names;
        return this.catch && q(b, this.catch.names), this.finally && q(b, this.finally.names), b;
      }
    }
    class T extends _ {
      constructor(b) {
        super(), this.error = b;
      }
      render(b) {
        return `catch(${this.error})` + super.render(b);
      }
    }
    T.kind = "catch";
    class D extends _ {
      render(b) {
        return "finally" + super.render(b);
      }
    }
    D.kind = "finally";
    class j {
      constructor(b, P = {}) {
        this._values = {}, this._blockStarts = [], this._constants = {}, this.opts = { ...P, _n: P.lines ? `
` : "" }, this._extScope = b, this._scope = new t.Scope({ parent: b }), this._nodes = [new w()];
      }
      toString() {
        return this._root.render(this.opts);
      }
      // returns unique name in the internal scope
      name(b) {
        return this._scope.name(b);
      }
      // reserves unique name in the external scope
      scopeName(b) {
        return this._extScope.name(b);
      }
      // reserves unique name in the external scope and assigns value to it
      scopeValue(b, P) {
        const N = this._extScope.value(b, P);
        return (this._values[N.prefix] || (this._values[N.prefix] = /* @__PURE__ */ new Set())).add(N), N;
      }
      getScopeValue(b, P) {
        return this._extScope.getValue(b, P);
      }
      // return code that assigns values in the external scope to the names that are used internally
      // (same names that were returned by gen.scopeName or gen.scopeValue)
      scopeRefs(b) {
        return this._extScope.scopeRefs(b, this._values);
      }
      scopeCode() {
        return this._extScope.scopeCode(this._values);
      }
      _def(b, P, N, M) {
        const B = this._scope.toName(P);
        return N !== void 0 && M && (this._constants[B.str] = N), this._leafNode(new s(b, B, N)), B;
      }
      // `const` declaration (`var` in es5 mode)
      const(b, P, N) {
        return this._def(t.varKinds.const, b, P, N);
      }
      // `let` declaration with optional assignment (`var` in es5 mode)
      let(b, P, N) {
        return this._def(t.varKinds.let, b, P, N);
      }
      // `var` declaration with optional assignment
      var(b, P, N) {
        return this._def(t.varKinds.var, b, P, N);
      }
      // assignment code
      assign(b, P, N) {
        return this._leafNode(new a(b, P, N));
      }
      // `+=` code
      add(b, P) {
        return this._leafNode(new c(b, e.operators.ADD, P));
      }
      // appends passed SafeExpr to code or executes Block
      code(b) {
        return typeof b == "function" ? b() : b !== r.nil && this._leafNode(new p(b)), this;
      }
      // returns code for object literal for the passed argument list of key-value pairs
      object(...b) {
        const P = ["{"];
        for (const [N, M] of b)
          P.length > 1 && P.push(","), P.push(N), (N !== M || this.opts.es5) && (P.push(":"), (0, r.addCodeArg)(P, M));
        return P.push("}"), new r._Code(P);
      }
      // `if` clause (or statement if `thenBody` and, optionally, `elseBody` are passed)
      if(b, P, N) {
        if (this._blockNode(new h(b)), P && N)
          this.code(P).else().code(N).endIf();
        else if (P)
          this.code(P).endIf();
        else if (N)
          throw new Error('CodeGen: "else" body without "then" body');
        return this;
      }
      // `else if` clause - invalid without `if` or after `else` clauses
      elseIf(b) {
        return this._elseNode(new h(b));
      }
      // `else` clause - only valid after `if` or `else if` clauses
      else() {
        return this._elseNode(new u());
      }
      // end `if` statement (needed if gen.if was used only with condition)
      endIf() {
        return this._endBlockNode(h, u);
      }
      _for(b, P) {
        return this._blockNode(b), P && this.code(P).endFor(), this;
      }
      // a generic `for` clause (or statement if `forBody` is passed)
      for(b, P) {
        return this._for(new m(b), P);
      }
      // `for` statement for a range of values
      forRange(b, P, N, M, B = this.opts.es5 ? t.varKinds.var : t.varKinds.let) {
        const Q = this._scope.toName(b);
        return this._for(new $(B, Q, P, N), () => M(Q));
      }
      // `for-of` statement (in es5 mode replace with a normal for loop)
      forOf(b, P, N, M = t.varKinds.const) {
        const B = this._scope.toName(b);
        if (this.opts.es5) {
          const Q = P instanceof r.Name ? P : this.var("_arr", P);
          return this.forRange("_i", 0, (0, r._)`${Q}.length`, (Y) => {
            this.var(B, (0, r._)`${Q}[${Y}]`), N(B);
          });
        }
        return this._for(new f("of", M, B, P), () => N(B));
      }
      // `for-in` statement.
      // With option `ownProperties` replaced with a `for-of` loop for object keys
      forIn(b, P, N, M = this.opts.es5 ? t.varKinds.var : t.varKinds.const) {
        if (this.opts.ownProperties)
          return this.forOf(b, (0, r._)`Object.keys(${P})`, N);
        const B = this._scope.toName(b);
        return this._for(new f("in", M, B, P), () => N(B));
      }
      // end `for` loop
      endFor() {
        return this._endBlockNode(l);
      }
      // `label` statement
      label(b) {
        return this._leafNode(new d(b));
      }
      // `break` statement
      break(b) {
        return this._leafNode(new g(b));
      }
      // `return` statement
      return(b) {
        const P = new S();
        if (this._blockNode(P), this.code(b), P.nodes.length !== 1)
          throw new Error('CodeGen: "return" should have one node');
        return this._endBlockNode(S);
      }
      // `try` statement
      try(b, P, N) {
        if (!P && !N)
          throw new Error('CodeGen: "try" without "catch" and "finally"');
        const M = new C();
        if (this._blockNode(M), this.code(b), P) {
          const B = this.name("e");
          this._currNode = M.catch = new T(B), P(B);
        }
        return N && (this._currNode = M.finally = new D(), this.code(N)), this._endBlockNode(T, D);
      }
      // `throw` statement
      throw(b) {
        return this._leafNode(new v(b));
      }
      // start self-balancing block
      block(b, P) {
        return this._blockStarts.push(this._nodes.length), b && this.code(b).endBlock(P), this;
      }
      // end the current self-balancing block
      endBlock(b) {
        const P = this._blockStarts.pop();
        if (P === void 0)
          throw new Error("CodeGen: not in self-balancing block");
        const N = this._nodes.length - P;
        if (N < 0 || b !== void 0 && N !== b)
          throw new Error(`CodeGen: wrong number of nodes: ${N} vs ${b} expected`);
        return this._nodes.length = P, this;
      }
      // `function` heading (or definition if funcBody is passed)
      func(b, P = r.nil, N, M) {
        return this._blockNode(new E(b, P, N)), M && this.code(M).endFunc(), this;
      }
      // end function definition
      endFunc() {
        return this._endBlockNode(E);
      }
      optimize(b = 1) {
        for (; b-- > 0; )
          this._root.optimizeNodes(), this._root.optimizeNames(this._root.names, this._constants);
      }
      _leafNode(b) {
        return this._currNode.nodes.push(b), this;
      }
      _blockNode(b) {
        this._currNode.nodes.push(b), this._nodes.push(b);
      }
      _endBlockNode(b, P) {
        const N = this._currNode;
        if (N instanceof b || P && N instanceof P)
          return this._nodes.pop(), this;
        throw new Error(`CodeGen: not in block "${P ? `${b.kind}/${P.kind}` : b.kind}"`);
      }
      _elseNode(b) {
        const P = this._currNode;
        if (!(P instanceof h))
          throw new Error('CodeGen: "else" without "if"');
        return this._currNode = P.else = b, this;
      }
      get _root() {
        return this._nodes[0];
      }
      get _currNode() {
        const b = this._nodes;
        return b[b.length - 1];
      }
      set _currNode(b) {
        const P = this._nodes;
        P[P.length - 1] = b;
      }
    }
    e.CodeGen = j;
    function q(O, b) {
      for (const P in b)
        O[P] = (O[P] || 0) + (b[P] || 0);
      return O;
    }
    function H(O, b) {
      return b instanceof r._CodeOrName ? q(O, b.names) : O;
    }
    function K(O, b, P) {
      if (O instanceof r.Name)
        return N(O);
      if (!M(O))
        return O;
      return new r._Code(O._items.reduce((B, Q) => (Q instanceof r.Name && (Q = N(Q)), Q instanceof r._Code ? B.push(...Q._items) : B.push(Q), B), []));
      function N(B) {
        const Q = P[B.str];
        return Q === void 0 || b[B.str] !== 1 ? B : (delete b[B.str], Q);
      }
      function M(B) {
        return B instanceof r._Code && B._items.some((Q) => Q instanceof r.Name && b[Q.str] === 1 && P[Q.str] !== void 0);
      }
    }
    function ee(O, b) {
      for (const P in b)
        O[P] = (O[P] || 0) - (b[P] || 0);
    }
    function ge(O) {
      return typeof O == "boolean" || typeof O == "number" || O === null ? !O : (0, r._)`!${x(O)}`;
    }
    e.not = ge;
    const $e = R(e.operators.AND);
    function Z(...O) {
      return O.reduce($e);
    }
    e.and = Z;
    const ke = R(e.operators.OR);
    function L(...O) {
      return O.reduce(ke);
    }
    e.or = L;
    function R(O) {
      return (b, P) => b === r.nil ? P : P === r.nil ? b : (0, r._)`${x(b)} ${O} ${x(P)}`;
    }
    function x(O) {
      return O instanceof r.Name ? O : (0, r._)`(${O})`;
    }
  })(_t)), _t;
}
var z = {}, mn;
function J() {
  if (mn) return z;
  mn = 1, Object.defineProperty(z, "__esModule", { value: !0 }), z.checkStrictMode = z.getErrorPath = z.Type = z.useFunc = z.setEvaluated = z.evaluatedPropsToName = z.mergeEvaluated = z.eachItem = z.unescapeJsonPointer = z.escapeJsonPointer = z.escapeFragment = z.unescapeFragment = z.schemaRefOrVal = z.schemaHasRulesButRef = z.schemaHasRules = z.checkUnknownRules = z.alwaysValidSchema = z.toHash = void 0;
  const e = /* @__PURE__ */ W(), r = /* @__PURE__ */ Xr();
  function t(f) {
    const E = {};
    for (const S of f)
      E[S] = !0;
    return E;
  }
  z.toHash = t;
  function n(f, E) {
    return typeof E == "boolean" ? E : Object.keys(E).length === 0 ? !0 : (i(f, E), !o(E, f.self.RULES.all));
  }
  z.alwaysValidSchema = n;
  function i(f, E = f.schema) {
    const { opts: S, self: C } = f;
    if (!S.strictSchema || typeof E == "boolean")
      return;
    const T = C.RULES.keywords;
    for (const D in E)
      T[D] || $(f, `unknown keyword: "${D}"`);
  }
  z.checkUnknownRules = i;
  function o(f, E) {
    if (typeof f == "boolean")
      return !f;
    for (const S in f)
      if (E[S])
        return !0;
    return !1;
  }
  z.schemaHasRules = o;
  function s(f, E) {
    if (typeof f == "boolean")
      return !f;
    for (const S in f)
      if (S !== "$ref" && E.all[S])
        return !0;
    return !1;
  }
  z.schemaHasRulesButRef = s;
  function a({ topSchemaRef: f, schemaPath: E }, S, C, T) {
    if (!T) {
      if (typeof S == "number" || typeof S == "boolean")
        return S;
      if (typeof S == "string")
        return (0, e._)`${S}`;
    }
    return (0, e._)`${f}${E}${(0, e.getProperty)(C)}`;
  }
  z.schemaRefOrVal = a;
  function c(f) {
    return v(decodeURIComponent(f));
  }
  z.unescapeFragment = c;
  function d(f) {
    return encodeURIComponent(g(f));
  }
  z.escapeFragment = d;
  function g(f) {
    return typeof f == "number" ? `${f}` : f.replace(/~/g, "~0").replace(/\//g, "~1");
  }
  z.escapeJsonPointer = g;
  function v(f) {
    return f.replace(/~1/g, "/").replace(/~0/g, "~");
  }
  z.unescapeJsonPointer = v;
  function p(f, E) {
    if (Array.isArray(f))
      for (const S of f)
        E(S);
    else
      E(f);
  }
  z.eachItem = p;
  function y({ mergeNames: f, mergeToName: E, mergeValues: S, resultToName: C }) {
    return (T, D, j, q) => {
      const H = j === void 0 ? D : j instanceof e.Name ? (D instanceof e.Name ? f(T, D, j) : E(T, D, j), j) : D instanceof e.Name ? (E(T, j, D), D) : S(D, j);
      return q === e.Name && !(H instanceof e.Name) ? C(T, H) : H;
    };
  }
  z.mergeEvaluated = {
    props: y({
      mergeNames: (f, E, S) => f.if((0, e._)`${S} !== true && ${E} !== undefined`, () => {
        f.if((0, e._)`${E} === true`, () => f.assign(S, !0), () => f.assign(S, (0, e._)`${S} || {}`).code((0, e._)`Object.assign(${S}, ${E})`));
      }),
      mergeToName: (f, E, S) => f.if((0, e._)`${S} !== true`, () => {
        E === !0 ? f.assign(S, !0) : (f.assign(S, (0, e._)`${S} || {}`), w(f, S, E));
      }),
      mergeValues: (f, E) => f === !0 ? !0 : { ...f, ...E },
      resultToName: _
    }),
    items: y({
      mergeNames: (f, E, S) => f.if((0, e._)`${S} !== true && ${E} !== undefined`, () => f.assign(S, (0, e._)`${E} === true ? true : ${S} > ${E} ? ${S} : ${E}`)),
      mergeToName: (f, E, S) => f.if((0, e._)`${S} !== true`, () => f.assign(S, E === !0 ? !0 : (0, e._)`${S} > ${E} ? ${S} : ${E}`)),
      mergeValues: (f, E) => f === !0 ? !0 : Math.max(f, E),
      resultToName: (f, E) => f.var("items", E)
    })
  };
  function _(f, E) {
    if (E === !0)
      return f.var("props", !0);
    const S = f.var("props", (0, e._)`{}`);
    return E !== void 0 && w(f, S, E), S;
  }
  z.evaluatedPropsToName = _;
  function w(f, E, S) {
    Object.keys(S).forEach((C) => f.assign((0, e._)`${E}${(0, e.getProperty)(C)}`, !0));
  }
  z.setEvaluated = w;
  const u = {};
  function h(f, E) {
    return f.scopeValue("func", {
      ref: E,
      code: u[E.code] || (u[E.code] = new r._Code(E.code))
    });
  }
  z.useFunc = h;
  var l;
  (function(f) {
    f[f.Num = 0] = "Num", f[f.Str = 1] = "Str";
  })(l || (z.Type = l = {}));
  function m(f, E, S) {
    if (f instanceof e.Name) {
      const C = E === l.Num;
      return S ? C ? (0, e._)`"[" + ${f} + "]"` : (0, e._)`"['" + ${f} + "']"` : C ? (0, e._)`"/" + ${f}` : (0, e._)`"/" + ${f}.replace(/~/g, "~0").replace(/\\//g, "~1")`;
    }
    return S ? (0, e.getProperty)(f).toString() : "/" + g(f);
  }
  z.getErrorPath = m;
  function $(f, E, S = f.opts.strictSchema) {
    if (S) {
      if (E = `strict mode: ${E}`, S === !0)
        throw new Error(E);
      f.self.logger.warn(E);
    }
  }
  return z.checkStrictMode = $, z;
}
var hr = {}, gn;
function xe() {
  if (gn) return hr;
  gn = 1, Object.defineProperty(hr, "__esModule", { value: !0 });
  const e = /* @__PURE__ */ W(), r = {
    // validation function arguments
    data: new e.Name("data"),
    // data passed to validation function
    // args passed from referencing schema
    valCxt: new e.Name("valCxt"),
    // validation/data context - should not be used directly, it is destructured to the names below
    instancePath: new e.Name("instancePath"),
    parentData: new e.Name("parentData"),
    parentDataProperty: new e.Name("parentDataProperty"),
    rootData: new e.Name("rootData"),
    // root data - same as the data passed to the first/top validation function
    dynamicAnchors: new e.Name("dynamicAnchors"),
    // used to support recursiveRef and dynamicRef
    // function scoped variables
    vErrors: new e.Name("vErrors"),
    // null or array of validation errors
    errors: new e.Name("errors"),
    // counter of validation errors
    this: new e.Name("this"),
    // "globals"
    self: new e.Name("self"),
    scope: new e.Name("scope"),
    // JTD serialize/parse name for JSON string and position
    json: new e.Name("json"),
    jsonPos: new e.Name("jsonPos"),
    jsonLen: new e.Name("jsonLen"),
    jsonPart: new e.Name("jsonPart")
  };
  return hr.default = r, hr;
}
var yn;
function lt() {
  return yn || (yn = 1, (function(e) {
    Object.defineProperty(e, "__esModule", { value: !0 }), e.extendErrors = e.resetErrorsCount = e.reportExtraError = e.reportError = e.keyword$DataError = e.keywordError = void 0;
    const r = /* @__PURE__ */ W(), t = /* @__PURE__ */ J(), n = /* @__PURE__ */ xe();
    e.keywordError = {
      message: ({ keyword: u }) => (0, r.str)`must pass "${u}" keyword validation`
    }, e.keyword$DataError = {
      message: ({ keyword: u, schemaType: h }) => h ? (0, r.str)`"${u}" keyword must be ${h} ($data)` : (0, r.str)`"${u}" keyword is invalid ($data)`
    };
    function i(u, h = e.keywordError, l, m) {
      const { it: $ } = u, { gen: f, compositeRule: E, allErrors: S } = $, C = v(u, h, l);
      m ?? (E || S) ? c(f, C) : d($, (0, r._)`[${C}]`);
    }
    e.reportError = i;
    function o(u, h = e.keywordError, l) {
      const { it: m } = u, { gen: $, compositeRule: f, allErrors: E } = m, S = v(u, h, l);
      c($, S), f || E || d(m, n.default.vErrors);
    }
    e.reportExtraError = o;
    function s(u, h) {
      u.assign(n.default.errors, h), u.if((0, r._)`${n.default.vErrors} !== null`, () => u.if(h, () => u.assign((0, r._)`${n.default.vErrors}.length`, h), () => u.assign(n.default.vErrors, null)));
    }
    e.resetErrorsCount = s;
    function a({ gen: u, keyword: h, schemaValue: l, data: m, errsCount: $, it: f }) {
      if ($ === void 0)
        throw new Error("ajv implementation error");
      const E = u.name("err");
      u.forRange("i", $, n.default.errors, (S) => {
        u.const(E, (0, r._)`${n.default.vErrors}[${S}]`), u.if((0, r._)`${E}.instancePath === undefined`, () => u.assign((0, r._)`${E}.instancePath`, (0, r.strConcat)(n.default.instancePath, f.errorPath))), u.assign((0, r._)`${E}.schemaPath`, (0, r.str)`${f.errSchemaPath}/${h}`), f.opts.verbose && (u.assign((0, r._)`${E}.schema`, l), u.assign((0, r._)`${E}.data`, m));
      });
    }
    e.extendErrors = a;
    function c(u, h) {
      const l = u.const("err", h);
      u.if((0, r._)`${n.default.vErrors} === null`, () => u.assign(n.default.vErrors, (0, r._)`[${l}]`), (0, r._)`${n.default.vErrors}.push(${l})`), u.code((0, r._)`${n.default.errors}++`);
    }
    function d(u, h) {
      const { gen: l, validateName: m, schemaEnv: $ } = u;
      $.$async ? l.throw((0, r._)`new ${u.ValidationError}(${h})`) : (l.assign((0, r._)`${m}.errors`, h), l.return(!1));
    }
    const g = {
      keyword: new r.Name("keyword"),
      schemaPath: new r.Name("schemaPath"),
      // also used in JTD errors
      params: new r.Name("params"),
      propertyName: new r.Name("propertyName"),
      message: new r.Name("message"),
      schema: new r.Name("schema"),
      parentSchema: new r.Name("parentSchema")
    };
    function v(u, h, l) {
      const { createErrors: m } = u.it;
      return m === !1 ? (0, r._)`{}` : p(u, h, l);
    }
    function p(u, h, l = {}) {
      const { gen: m, it: $ } = u, f = [
        y($, l),
        _(u, l)
      ];
      return w(u, h, f), m.object(...f);
    }
    function y({ errorPath: u }, { instancePath: h }) {
      const l = h ? (0, r.str)`${u}${(0, t.getErrorPath)(h, t.Type.Str)}` : u;
      return [n.default.instancePath, (0, r.strConcat)(n.default.instancePath, l)];
    }
    function _({ keyword: u, it: { errSchemaPath: h } }, { schemaPath: l, parentSchema: m }) {
      let $ = m ? h : (0, r.str)`${h}/${u}`;
      return l && ($ = (0, r.str)`${$}${(0, t.getErrorPath)(l, t.Type.Str)}`), [g.schemaPath, $];
    }
    function w(u, { params: h, message: l }, m) {
      const { keyword: $, data: f, schemaValue: E, it: S } = u, { opts: C, propertyName: T, topSchemaRef: D, schemaPath: j } = S;
      m.push([g.keyword, $], [g.params, typeof h == "function" ? h(u) : h || (0, r._)`{}`]), C.messages && m.push([g.message, typeof l == "function" ? l(u) : l]), C.verbose && m.push([g.schema, E], [g.parentSchema, (0, r._)`${D}${j}`], [n.default.data, f]), T && m.push([g.propertyName, T]);
    }
  })(vt)), vt;
}
var vn;
function Ts() {
  if (vn) return De;
  vn = 1, Object.defineProperty(De, "__esModule", { value: !0 }), De.boolOrEmptySchema = De.topBoolOrEmptySchema = void 0;
  const e = /* @__PURE__ */ lt(), r = /* @__PURE__ */ W(), t = /* @__PURE__ */ xe(), n = {
    message: "boolean schema is false"
  };
  function i(a) {
    const { gen: c, schema: d, validateName: g } = a;
    d === !1 ? s(a, !1) : typeof d == "object" && d.$async === !0 ? c.return(t.default.data) : (c.assign((0, r._)`${g}.errors`, null), c.return(!0));
  }
  De.topBoolOrEmptySchema = i;
  function o(a, c) {
    const { gen: d, schema: g } = a;
    g === !1 ? (d.var(c, !1), s(a)) : d.var(c, !0);
  }
  De.boolOrEmptySchema = o;
  function s(a, c) {
    const { gen: d, data: g } = a, v = {
      gen: d,
      keyword: "false schema",
      data: g,
      schema: !1,
      schemaCode: !1,
      schemaValue: !1,
      params: {},
      it: a
    };
    (0, e.reportError)(v, n, void 0, c);
  }
  return De;
}
var se = {}, je = {}, _n;
function io() {
  if (_n) return je;
  _n = 1, Object.defineProperty(je, "__esModule", { value: !0 }), je.getRules = je.isJSONType = void 0;
  const e = ["string", "number", "integer", "boolean", "null", "object", "array"], r = new Set(e);
  function t(i) {
    return typeof i == "string" && r.has(i);
  }
  je.isJSONType = t;
  function n() {
    const i = {
      number: { type: "number", rules: [] },
      string: { type: "string", rules: [] },
      array: { type: "array", rules: [] },
      object: { type: "object", rules: [] }
    };
    return {
      types: { ...i, integer: !0, boolean: !0, null: !0 },
      rules: [{ rules: [] }, i.number, i.string, i.array, i.object],
      post: { rules: [] },
      all: {},
      keywords: {}
    };
  }
  return je.getRules = n, je;
}
var Pe = {}, wn;
function oo() {
  if (wn) return Pe;
  wn = 1, Object.defineProperty(Pe, "__esModule", { value: !0 }), Pe.shouldUseRule = Pe.shouldUseGroup = Pe.schemaHasRulesForType = void 0;
  function e({ schema: n, self: i }, o) {
    const s = i.RULES.types[o];
    return s && s !== !0 && r(n, s);
  }
  Pe.schemaHasRulesForType = e;
  function r(n, i) {
    return i.rules.some((o) => t(n, o));
  }
  Pe.shouldUseGroup = r;
  function t(n, i) {
    var o;
    return n[i.keyword] !== void 0 || ((o = i.definition.implements) === null || o === void 0 ? void 0 : o.some((s) => n[s] !== void 0));
  }
  return Pe.shouldUseRule = t, Pe;
}
var bn;
function Zr() {
  if (bn) return se;
  bn = 1, Object.defineProperty(se, "__esModule", { value: !0 }), se.reportTypeError = se.checkDataTypes = se.checkDataType = se.coerceAndCheckDataType = se.getJSONTypes = se.getSchemaTypes = se.DataType = void 0;
  const e = /* @__PURE__ */ io(), r = /* @__PURE__ */ oo(), t = /* @__PURE__ */ lt(), n = /* @__PURE__ */ W(), i = /* @__PURE__ */ J();
  var o;
  (function(l) {
    l[l.Correct = 0] = "Correct", l[l.Wrong = 1] = "Wrong";
  })(o || (se.DataType = o = {}));
  function s(l) {
    const m = a(l.type);
    if (m.includes("null")) {
      if (l.nullable === !1)
        throw new Error("type: null contradicts nullable: false");
    } else {
      if (!m.length && l.nullable !== void 0)
        throw new Error('"nullable" cannot be used without "type"');
      l.nullable === !0 && m.push("null");
    }
    return m;
  }
  se.getSchemaTypes = s;
  function a(l) {
    const m = Array.isArray(l) ? l : l ? [l] : [];
    if (m.every(e.isJSONType))
      return m;
    throw new Error("type must be JSONType or JSONType[]: " + m.join(","));
  }
  se.getJSONTypes = a;
  function c(l, m) {
    const { gen: $, data: f, opts: E } = l, S = g(m, E.coerceTypes), C = m.length > 0 && !(S.length === 0 && m.length === 1 && (0, r.schemaHasRulesForType)(l, m[0]));
    if (C) {
      const T = _(m, f, E.strictNumbers, o.Wrong);
      $.if(T, () => {
        S.length ? v(l, m, S) : u(l);
      });
    }
    return C;
  }
  se.coerceAndCheckDataType = c;
  const d = /* @__PURE__ */ new Set(["string", "number", "integer", "boolean", "null"]);
  function g(l, m) {
    return m ? l.filter(($) => d.has($) || m === "array" && $ === "array") : [];
  }
  function v(l, m, $) {
    const { gen: f, data: E, opts: S } = l, C = f.let("dataType", (0, n._)`typeof ${E}`), T = f.let("coerced", (0, n._)`undefined`);
    S.coerceTypes === "array" && f.if((0, n._)`${C} == 'object' && Array.isArray(${E}) && ${E}.length == 1`, () => f.assign(E, (0, n._)`${E}[0]`).assign(C, (0, n._)`typeof ${E}`).if(_(m, E, S.strictNumbers), () => f.assign(T, E))), f.if((0, n._)`${T} !== undefined`);
    for (const j of $)
      (d.has(j) || j === "array" && S.coerceTypes === "array") && D(j);
    f.else(), u(l), f.endIf(), f.if((0, n._)`${T} !== undefined`, () => {
      f.assign(E, T), p(l, T);
    });
    function D(j) {
      switch (j) {
        case "string":
          f.elseIf((0, n._)`${C} == "number" || ${C} == "boolean"`).assign(T, (0, n._)`"" + ${E}`).elseIf((0, n._)`${E} === null`).assign(T, (0, n._)`""`);
          return;
        case "number":
          f.elseIf((0, n._)`${C} == "boolean" || ${E} === null
              || (${C} == "string" && ${E} && ${E} == +${E})`).assign(T, (0, n._)`+${E}`);
          return;
        case "integer":
          f.elseIf((0, n._)`${C} === "boolean" || ${E} === null
              || (${C} === "string" && ${E} && ${E} == +${E} && !(${E} % 1))`).assign(T, (0, n._)`+${E}`);
          return;
        case "boolean":
          f.elseIf((0, n._)`${E} === "false" || ${E} === 0 || ${E} === null`).assign(T, !1).elseIf((0, n._)`${E} === "true" || ${E} === 1`).assign(T, !0);
          return;
        case "null":
          f.elseIf((0, n._)`${E} === "" || ${E} === 0 || ${E} === false`), f.assign(T, null);
          return;
        case "array":
          f.elseIf((0, n._)`${C} === "string" || ${C} === "number"
              || ${C} === "boolean" || ${E} === null`).assign(T, (0, n._)`[${E}]`);
      }
    }
  }
  function p({ gen: l, parentData: m, parentDataProperty: $ }, f) {
    l.if((0, n._)`${m} !== undefined`, () => l.assign((0, n._)`${m}[${$}]`, f));
  }
  function y(l, m, $, f = o.Correct) {
    const E = f === o.Correct ? n.operators.EQ : n.operators.NEQ;
    let S;
    switch (l) {
      case "null":
        return (0, n._)`${m} ${E} null`;
      case "array":
        S = (0, n._)`Array.isArray(${m})`;
        break;
      case "object":
        S = (0, n._)`${m} && typeof ${m} == "object" && !Array.isArray(${m})`;
        break;
      case "integer":
        S = C((0, n._)`!(${m} % 1) && !isNaN(${m})`);
        break;
      case "number":
        S = C();
        break;
      default:
        return (0, n._)`typeof ${m} ${E} ${l}`;
    }
    return f === o.Correct ? S : (0, n.not)(S);
    function C(T = n.nil) {
      return (0, n.and)((0, n._)`typeof ${m} == "number"`, T, $ ? (0, n._)`isFinite(${m})` : n.nil);
    }
  }
  se.checkDataType = y;
  function _(l, m, $, f) {
    if (l.length === 1)
      return y(l[0], m, $, f);
    let E;
    const S = (0, i.toHash)(l);
    if (S.array && S.object) {
      const C = (0, n._)`typeof ${m} != "object"`;
      E = S.null ? C : (0, n._)`!${m} || ${C}`, delete S.null, delete S.array, delete S.object;
    } else
      E = n.nil;
    S.number && delete S.integer;
    for (const C in S)
      E = (0, n.and)(E, y(C, m, $, f));
    return E;
  }
  se.checkDataTypes = _;
  const w = {
    message: ({ schema: l }) => `must be ${l}`,
    params: ({ schema: l, schemaValue: m }) => typeof l == "string" ? (0, n._)`{type: ${l}}` : (0, n._)`{type: ${m}}`
  };
  function u(l) {
    const m = h(l);
    (0, t.reportError)(m, w);
  }
  se.reportTypeError = u;
  function h(l) {
    const { gen: m, data: $, schema: f } = l, E = (0, i.schemaRefOrVal)(l, f, "type");
    return {
      gen: m,
      keyword: "type",
      data: $,
      schema: f.type,
      schemaCode: E,
      schemaValue: E,
      parentSchema: f,
      params: {},
      it: l
    };
  }
  return se;
}
var tr = {}, En;
function Ns() {
  if (En) return tr;
  En = 1, Object.defineProperty(tr, "__esModule", { value: !0 }), tr.assignDefaults = void 0;
  const e = /* @__PURE__ */ W(), r = /* @__PURE__ */ J();
  function t(i, o) {
    const { properties: s, items: a } = i.schema;
    if (o === "object" && s)
      for (const c in s)
        n(i, c, s[c].default);
    else o === "array" && Array.isArray(a) && a.forEach((c, d) => n(i, d, c.default));
  }
  tr.assignDefaults = t;
  function n(i, o, s) {
    const { gen: a, compositeRule: c, data: d, opts: g } = i;
    if (s === void 0)
      return;
    const v = (0, e._)`${d}${(0, e.getProperty)(o)}`;
    if (c) {
      (0, r.checkStrictMode)(i, `default is ignored for: ${v}`);
      return;
    }
    let p = (0, e._)`${v} === undefined`;
    g.useDefaults === "empty" && (p = (0, e._)`${p} || ${v} === null || ${v} === ""`), a.if(p, (0, e._)`${v} = ${(0, e.stringify)(s)}`);
  }
  return tr;
}
var _e = {}, X = {}, $n;
function we() {
  if ($n) return X;
  $n = 1, Object.defineProperty(X, "__esModule", { value: !0 }), X.validateUnion = X.validateArray = X.usePattern = X.callValidateCode = X.schemaProperties = X.allSchemaProperties = X.noPropertyInData = X.propertyInData = X.isOwnProperty = X.hasPropFunc = X.reportMissingProp = X.checkMissingProp = X.checkReportMissingProp = void 0;
  const e = /* @__PURE__ */ W(), r = /* @__PURE__ */ J(), t = /* @__PURE__ */ xe(), n = /* @__PURE__ */ J();
  function i(l, m) {
    const { gen: $, data: f, it: E } = l;
    $.if(g($, f, m, E.opts.ownProperties), () => {
      l.setParams({ missingProperty: (0, e._)`${m}` }, !0), l.error();
    });
  }
  X.checkReportMissingProp = i;
  function o({ gen: l, data: m, it: { opts: $ } }, f, E) {
    return (0, e.or)(...f.map((S) => (0, e.and)(g(l, m, S, $.ownProperties), (0, e._)`${E} = ${S}`)));
  }
  X.checkMissingProp = o;
  function s(l, m) {
    l.setParams({ missingProperty: m }, !0), l.error();
  }
  X.reportMissingProp = s;
  function a(l) {
    return l.scopeValue("func", {
      // eslint-disable-next-line @typescript-eslint/unbound-method
      ref: Object.prototype.hasOwnProperty,
      code: (0, e._)`Object.prototype.hasOwnProperty`
    });
  }
  X.hasPropFunc = a;
  function c(l, m, $) {
    return (0, e._)`${a(l)}.call(${m}, ${$})`;
  }
  X.isOwnProperty = c;
  function d(l, m, $, f) {
    const E = (0, e._)`${m}${(0, e.getProperty)($)} !== undefined`;
    return f ? (0, e._)`${E} && ${c(l, m, $)}` : E;
  }
  X.propertyInData = d;
  function g(l, m, $, f) {
    const E = (0, e._)`${m}${(0, e.getProperty)($)} === undefined`;
    return f ? (0, e.or)(E, (0, e.not)(c(l, m, $))) : E;
  }
  X.noPropertyInData = g;
  function v(l) {
    return l ? Object.keys(l).filter((m) => m !== "__proto__") : [];
  }
  X.allSchemaProperties = v;
  function p(l, m) {
    return v(m).filter(($) => !(0, r.alwaysValidSchema)(l, m[$]));
  }
  X.schemaProperties = p;
  function y({ schemaCode: l, data: m, it: { gen: $, topSchemaRef: f, schemaPath: E, errorPath: S }, it: C }, T, D, j) {
    const q = j ? (0, e._)`${l}, ${m}, ${f}${E}` : m, H = [
      [t.default.instancePath, (0, e.strConcat)(t.default.instancePath, S)],
      [t.default.parentData, C.parentData],
      [t.default.parentDataProperty, C.parentDataProperty],
      [t.default.rootData, t.default.rootData]
    ];
    C.opts.dynamicRef && H.push([t.default.dynamicAnchors, t.default.dynamicAnchors]);
    const K = (0, e._)`${q}, ${$.object(...H)}`;
    return D !== e.nil ? (0, e._)`${T}.call(${D}, ${K})` : (0, e._)`${T}(${K})`;
  }
  X.callValidateCode = y;
  const _ = (0, e._)`new RegExp`;
  function w({ gen: l, it: { opts: m } }, $) {
    const f = m.unicodeRegExp ? "u" : "", { regExp: E } = m.code, S = E($, f);
    return l.scopeValue("pattern", {
      key: S.toString(),
      ref: S,
      code: (0, e._)`${E.code === "new RegExp" ? _ : (0, n.useFunc)(l, E)}(${$}, ${f})`
    });
  }
  X.usePattern = w;
  function u(l) {
    const { gen: m, data: $, keyword: f, it: E } = l, S = m.name("valid");
    if (E.allErrors) {
      const T = m.let("valid", !0);
      return C(() => m.assign(T, !1)), T;
    }
    return m.var(S, !0), C(() => m.break()), S;
    function C(T) {
      const D = m.const("len", (0, e._)`${$}.length`);
      m.forRange("i", 0, D, (j) => {
        l.subschema({
          keyword: f,
          dataProp: j,
          dataPropType: r.Type.Num
        }, S), m.if((0, e.not)(S), T);
      });
    }
  }
  X.validateArray = u;
  function h(l) {
    const { gen: m, schema: $, keyword: f, it: E } = l;
    if (!Array.isArray($))
      throw new Error("ajv implementation error");
    if ($.some((D) => (0, r.alwaysValidSchema)(E, D)) && !E.opts.unevaluated)
      return;
    const C = m.let("valid", !1), T = m.name("_valid");
    m.block(() => $.forEach((D, j) => {
      const q = l.subschema({
        keyword: f,
        schemaProp: j,
        compositeRule: !0
      }, T);
      m.assign(C, (0, e._)`${C} || ${T}`), l.mergeValidEvaluated(q, T) || m.if((0, e.not)(C));
    })), l.result(C, () => l.reset(), () => l.error(!0));
  }
  return X.validateUnion = h, X;
}
var Sn;
function Is() {
  if (Sn) return _e;
  Sn = 1, Object.defineProperty(_e, "__esModule", { value: !0 }), _e.validateKeywordUsage = _e.validSchemaType = _e.funcKeywordCode = _e.macroKeywordCode = void 0;
  const e = /* @__PURE__ */ W(), r = /* @__PURE__ */ xe(), t = /* @__PURE__ */ we(), n = /* @__PURE__ */ lt();
  function i(p, y) {
    const { gen: _, keyword: w, schema: u, parentSchema: h, it: l } = p, m = y.macro.call(l.self, u, h, l), $ = d(_, w, m);
    l.opts.validateSchema !== !1 && l.self.validateSchema(m, !0);
    const f = _.name("valid");
    p.subschema({
      schema: m,
      schemaPath: e.nil,
      errSchemaPath: `${l.errSchemaPath}/${w}`,
      topSchemaRef: $,
      compositeRule: !0
    }, f), p.pass(f, () => p.error(!0));
  }
  _e.macroKeywordCode = i;
  function o(p, y) {
    var _;
    const { gen: w, keyword: u, schema: h, parentSchema: l, $data: m, it: $ } = p;
    c($, y);
    const f = !m && y.compile ? y.compile.call($.self, h, l, $) : y.validate, E = d(w, u, f), S = w.let("valid");
    p.block$data(S, C), p.ok((_ = y.valid) !== null && _ !== void 0 ? _ : S);
    function C() {
      if (y.errors === !1)
        j(), y.modifying && s(p), q(() => p.error());
      else {
        const H = y.async ? T() : D();
        y.modifying && s(p), q(() => a(p, H));
      }
    }
    function T() {
      const H = w.let("ruleErrs", null);
      return w.try(() => j((0, e._)`await `), (K) => w.assign(S, !1).if((0, e._)`${K} instanceof ${$.ValidationError}`, () => w.assign(H, (0, e._)`${K}.errors`), () => w.throw(K))), H;
    }
    function D() {
      const H = (0, e._)`${E}.errors`;
      return w.assign(H, null), j(e.nil), H;
    }
    function j(H = y.async ? (0, e._)`await ` : e.nil) {
      const K = $.opts.passContext ? r.default.this : r.default.self, ee = !("compile" in y && !m || y.schema === !1);
      w.assign(S, (0, e._)`${H}${(0, t.callValidateCode)(p, E, K, ee)}`, y.modifying);
    }
    function q(H) {
      var K;
      w.if((0, e.not)((K = y.valid) !== null && K !== void 0 ? K : S), H);
    }
  }
  _e.funcKeywordCode = o;
  function s(p) {
    const { gen: y, data: _, it: w } = p;
    y.if(w.parentData, () => y.assign(_, (0, e._)`${w.parentData}[${w.parentDataProperty}]`));
  }
  function a(p, y) {
    const { gen: _ } = p;
    _.if((0, e._)`Array.isArray(${y})`, () => {
      _.assign(r.default.vErrors, (0, e._)`${r.default.vErrors} === null ? ${y} : ${r.default.vErrors}.concat(${y})`).assign(r.default.errors, (0, e._)`${r.default.vErrors}.length`), (0, n.extendErrors)(p);
    }, () => p.error());
  }
  function c({ schemaEnv: p }, y) {
    if (y.async && !p.$async)
      throw new Error("async keyword in sync schema");
  }
  function d(p, y, _) {
    if (_ === void 0)
      throw new Error(`keyword "${y}" failed to compile`);
    return p.scopeValue("keyword", typeof _ == "function" ? { ref: _ } : { ref: _, code: (0, e.stringify)(_) });
  }
  function g(p, y, _ = !1) {
    return !y.length || y.some((w) => w === "array" ? Array.isArray(p) : w === "object" ? p && typeof p == "object" && !Array.isArray(p) : typeof p == w || _ && typeof p > "u");
  }
  _e.validSchemaType = g;
  function v({ schema: p, opts: y, self: _, errSchemaPath: w }, u, h) {
    if (Array.isArray(u.keyword) ? !u.keyword.includes(h) : u.keyword !== h)
      throw new Error("ajv implementation error");
    const l = u.dependencies;
    if (l?.some((m) => !Object.prototype.hasOwnProperty.call(p, m)))
      throw new Error(`parent schema must have dependencies of ${h}: ${l.join(",")}`);
    if (u.validateSchema && !u.validateSchema(p[h])) {
      const $ = `keyword "${h}" value is invalid at path "${w}": ` + _.errorsText(u.validateSchema.errors);
      if (y.validateSchema === "log")
        _.logger.error($);
      else
        throw new Error($);
    }
  }
  return _e.validateKeywordUsage = v, _e;
}
var Ae = {}, Pn;
function xs() {
  if (Pn) return Ae;
  Pn = 1, Object.defineProperty(Ae, "__esModule", { value: !0 }), Ae.extendSubschemaMode = Ae.extendSubschemaData = Ae.getSubschema = void 0;
  const e = /* @__PURE__ */ W(), r = /* @__PURE__ */ J();
  function t(o, { keyword: s, schemaProp: a, schema: c, schemaPath: d, errSchemaPath: g, topSchemaRef: v }) {
    if (s !== void 0 && c !== void 0)
      throw new Error('both "keyword" and "schema" passed, only one allowed');
    if (s !== void 0) {
      const p = o.schema[s];
      return a === void 0 ? {
        schema: p,
        schemaPath: (0, e._)`${o.schemaPath}${(0, e.getProperty)(s)}`,
        errSchemaPath: `${o.errSchemaPath}/${s}`
      } : {
        schema: p[a],
        schemaPath: (0, e._)`${o.schemaPath}${(0, e.getProperty)(s)}${(0, e.getProperty)(a)}`,
        errSchemaPath: `${o.errSchemaPath}/${s}/${(0, r.escapeFragment)(a)}`
      };
    }
    if (c !== void 0) {
      if (d === void 0 || g === void 0 || v === void 0)
        throw new Error('"schemaPath", "errSchemaPath" and "topSchemaRef" are required with "schema"');
      return {
        schema: c,
        schemaPath: d,
        topSchemaRef: v,
        errSchemaPath: g
      };
    }
    throw new Error('either "keyword" or "schema" must be passed');
  }
  Ae.getSubschema = t;
  function n(o, s, { dataProp: a, dataPropType: c, data: d, dataTypes: g, propertyName: v }) {
    if (d !== void 0 && a !== void 0)
      throw new Error('both "data" and "dataProp" passed, only one allowed');
    const { gen: p } = s;
    if (a !== void 0) {
      const { errorPath: _, dataPathArr: w, opts: u } = s, h = p.let("data", (0, e._)`${s.data}${(0, e.getProperty)(a)}`, !0);
      y(h), o.errorPath = (0, e.str)`${_}${(0, r.getErrorPath)(a, c, u.jsPropertySyntax)}`, o.parentDataProperty = (0, e._)`${a}`, o.dataPathArr = [...w, o.parentDataProperty];
    }
    if (d !== void 0) {
      const _ = d instanceof e.Name ? d : p.let("data", d, !0);
      y(_), v !== void 0 && (o.propertyName = v);
    }
    g && (o.dataTypes = g);
    function y(_) {
      o.data = _, o.dataLevel = s.dataLevel + 1, o.dataTypes = [], s.definedProperties = /* @__PURE__ */ new Set(), o.parentData = s.data, o.dataNames = [...s.dataNames, _];
    }
  }
  Ae.extendSubschemaData = n;
  function i(o, { jtdDiscriminator: s, jtdMetadata: a, compositeRule: c, createErrors: d, allErrors: g }) {
    c !== void 0 && (o.compositeRule = c), d !== void 0 && (o.createErrors = d), g !== void 0 && (o.allErrors = g), o.jtdDiscriminator = s, o.jtdMetadata = a;
  }
  return Ae.extendSubschemaMode = i, Ae;
}
var ce = {}, Et, An;
function so() {
  return An || (An = 1, Et = function e(r, t) {
    if (r === t) return !0;
    if (r && t && typeof r == "object" && typeof t == "object") {
      if (r.constructor !== t.constructor) return !1;
      var n, i, o;
      if (Array.isArray(r)) {
        if (n = r.length, n != t.length) return !1;
        for (i = n; i-- !== 0; )
          if (!e(r[i], t[i])) return !1;
        return !0;
      }
      if (r.constructor === RegExp) return r.source === t.source && r.flags === t.flags;
      if (r.valueOf !== Object.prototype.valueOf) return r.valueOf() === t.valueOf();
      if (r.toString !== Object.prototype.toString) return r.toString() === t.toString();
      if (o = Object.keys(r), n = o.length, n !== Object.keys(t).length) return !1;
      for (i = n; i-- !== 0; )
        if (!Object.prototype.hasOwnProperty.call(t, o[i])) return !1;
      for (i = n; i-- !== 0; ) {
        var s = o[i];
        if (!e(r[s], t[s])) return !1;
      }
      return !0;
    }
    return r !== r && t !== t;
  }), Et;
}
var $t = { exports: {} }, Rn;
function Ds() {
  if (Rn) return $t.exports;
  Rn = 1;
  var e = $t.exports = function(n, i, o) {
    typeof i == "function" && (o = i, i = {}), o = i.cb || o;
    var s = typeof o == "function" ? o : o.pre || function() {
    }, a = o.post || function() {
    };
    r(i, s, a, n, "", n);
  };
  e.keywords = {
    additionalItems: !0,
    items: !0,
    contains: !0,
    additionalProperties: !0,
    propertyNames: !0,
    not: !0,
    if: !0,
    then: !0,
    else: !0
  }, e.arrayKeywords = {
    items: !0,
    allOf: !0,
    anyOf: !0,
    oneOf: !0
  }, e.propsKeywords = {
    $defs: !0,
    definitions: !0,
    properties: !0,
    patternProperties: !0,
    dependencies: !0
  }, e.skipKeywords = {
    default: !0,
    enum: !0,
    const: !0,
    required: !0,
    maximum: !0,
    minimum: !0,
    exclusiveMaximum: !0,
    exclusiveMinimum: !0,
    multipleOf: !0,
    maxLength: !0,
    minLength: !0,
    pattern: !0,
    format: !0,
    maxItems: !0,
    minItems: !0,
    uniqueItems: !0,
    maxProperties: !0,
    minProperties: !0
  };
  function r(n, i, o, s, a, c, d, g, v, p) {
    if (s && typeof s == "object" && !Array.isArray(s)) {
      i(s, a, c, d, g, v, p);
      for (var y in s) {
        var _ = s[y];
        if (Array.isArray(_)) {
          if (y in e.arrayKeywords)
            for (var w = 0; w < _.length; w++)
              r(n, i, o, _[w], a + "/" + y + "/" + w, c, a, y, s, w);
        } else if (y in e.propsKeywords) {
          if (_ && typeof _ == "object")
            for (var u in _)
              r(n, i, o, _[u], a + "/" + y + "/" + t(u), c, a, y, s, u);
        } else (y in e.keywords || n.allKeys && !(y in e.skipKeywords)) && r(n, i, o, _, a + "/" + y, c, a, y, s);
      }
      o(s, a, c, d, g, v, p);
    }
  }
  function t(n) {
    return n.replace(/~/g, "~0").replace(/\//g, "~1");
  }
  return $t.exports;
}
var kn;
function ct() {
  if (kn) return ce;
  kn = 1, Object.defineProperty(ce, "__esModule", { value: !0 }), ce.getSchemaRefs = ce.resolveUrl = ce.normalizeId = ce._getFullPath = ce.getFullPath = ce.inlineRef = void 0;
  const e = /* @__PURE__ */ J(), r = so(), t = Ds(), n = /* @__PURE__ */ new Set([
    "type",
    "format",
    "pattern",
    "maxLength",
    "minLength",
    "maxProperties",
    "minProperties",
    "maxItems",
    "minItems",
    "maximum",
    "minimum",
    "uniqueItems",
    "multipleOf",
    "required",
    "enum",
    "const"
  ]);
  function i(w, u = !0) {
    return typeof w == "boolean" ? !0 : u === !0 ? !s(w) : u ? a(w) <= u : !1;
  }
  ce.inlineRef = i;
  const o = /* @__PURE__ */ new Set([
    "$ref",
    "$recursiveRef",
    "$recursiveAnchor",
    "$dynamicRef",
    "$dynamicAnchor"
  ]);
  function s(w) {
    for (const u in w) {
      if (o.has(u))
        return !0;
      const h = w[u];
      if (Array.isArray(h) && h.some(s) || typeof h == "object" && s(h))
        return !0;
    }
    return !1;
  }
  function a(w) {
    let u = 0;
    for (const h in w) {
      if (h === "$ref")
        return 1 / 0;
      if (u++, !n.has(h) && (typeof w[h] == "object" && (0, e.eachItem)(w[h], (l) => u += a(l)), u === 1 / 0))
        return 1 / 0;
    }
    return u;
  }
  function c(w, u = "", h) {
    h !== !1 && (u = v(u));
    const l = w.parse(u);
    return d(w, l);
  }
  ce.getFullPath = c;
  function d(w, u) {
    return w.serialize(u).split("#")[0] + "#";
  }
  ce._getFullPath = d;
  const g = /#\/?$/;
  function v(w) {
    return w ? w.replace(g, "") : "";
  }
  ce.normalizeId = v;
  function p(w, u, h) {
    return h = v(h), w.resolve(u, h);
  }
  ce.resolveUrl = p;
  const y = /^[a-z_][-a-z0-9._]*$/i;
  function _(w, u) {
    if (typeof w == "boolean")
      return {};
    const { schemaId: h, uriResolver: l } = this.opts, m = v(w[h] || u), $ = { "": m }, f = c(l, m, !1), E = {}, S = /* @__PURE__ */ new Set();
    return t(w, { allKeys: !0 }, (D, j, q, H) => {
      if (H === void 0)
        return;
      const K = f + j;
      let ee = $[H];
      typeof D[h] == "string" && (ee = ge.call(this, D[h])), $e.call(this, D.$anchor), $e.call(this, D.$dynamicAnchor), $[j] = ee;
      function ge(Z) {
        const ke = this.opts.uriResolver.resolve;
        if (Z = v(ee ? ke(ee, Z) : Z), S.has(Z))
          throw T(Z);
        S.add(Z);
        let L = this.refs[Z];
        return typeof L == "string" && (L = this.refs[L]), typeof L == "object" ? C(D, L.schema, Z) : Z !== v(K) && (Z[0] === "#" ? (C(D, E[Z], Z), E[Z] = D) : this.refs[Z] = K), Z;
      }
      function $e(Z) {
        if (typeof Z == "string") {
          if (!y.test(Z))
            throw new Error(`invalid anchor "${Z}"`);
          ge.call(this, `#${Z}`);
        }
      }
    }), E;
    function C(D, j, q) {
      if (j !== void 0 && !r(D, j))
        throw T(q);
    }
    function T(D) {
      return new Error(`reference "${D}" resolves to more than one schema`);
    }
  }
  return ce.getSchemaRefs = _, ce;
}
var On;
function ut() {
  if (On) return Se;
  On = 1, Object.defineProperty(Se, "__esModule", { value: !0 }), Se.getData = Se.KeywordCxt = Se.validateFunctionCode = void 0;
  const e = /* @__PURE__ */ Ts(), r = /* @__PURE__ */ Zr(), t = /* @__PURE__ */ oo(), n = /* @__PURE__ */ Zr(), i = /* @__PURE__ */ Ns(), o = /* @__PURE__ */ Is(), s = /* @__PURE__ */ xs(), a = /* @__PURE__ */ W(), c = /* @__PURE__ */ xe(), d = /* @__PURE__ */ ct(), g = /* @__PURE__ */ J(), v = /* @__PURE__ */ lt();
  function p(A) {
    if (f(A) && (S(A), $(A))) {
      u(A);
      return;
    }
    y(A, () => (0, e.topBoolOrEmptySchema)(A));
  }
  Se.validateFunctionCode = p;
  function y({ gen: A, validateName: k, schema: I, schemaEnv: F, opts: U }, G) {
    U.code.es5 ? A.func(k, (0, a._)`${c.default.data}, ${c.default.valCxt}`, F.$async, () => {
      A.code((0, a._)`"use strict"; ${l(I, U)}`), w(A, U), A.code(G);
    }) : A.func(k, (0, a._)`${c.default.data}, ${_(U)}`, F.$async, () => A.code(l(I, U)).code(G));
  }
  function _(A) {
    return (0, a._)`{${c.default.instancePath}="", ${c.default.parentData}, ${c.default.parentDataProperty}, ${c.default.rootData}=${c.default.data}${A.dynamicRef ? (0, a._)`, ${c.default.dynamicAnchors}={}` : a.nil}}={}`;
  }
  function w(A, k) {
    A.if(c.default.valCxt, () => {
      A.var(c.default.instancePath, (0, a._)`${c.default.valCxt}.${c.default.instancePath}`), A.var(c.default.parentData, (0, a._)`${c.default.valCxt}.${c.default.parentData}`), A.var(c.default.parentDataProperty, (0, a._)`${c.default.valCxt}.${c.default.parentDataProperty}`), A.var(c.default.rootData, (0, a._)`${c.default.valCxt}.${c.default.rootData}`), k.dynamicRef && A.var(c.default.dynamicAnchors, (0, a._)`${c.default.valCxt}.${c.default.dynamicAnchors}`);
    }, () => {
      A.var(c.default.instancePath, (0, a._)`""`), A.var(c.default.parentData, (0, a._)`undefined`), A.var(c.default.parentDataProperty, (0, a._)`undefined`), A.var(c.default.rootData, c.default.data), k.dynamicRef && A.var(c.default.dynamicAnchors, (0, a._)`{}`);
    });
  }
  function u(A) {
    const { schema: k, opts: I, gen: F } = A;
    y(A, () => {
      I.$comment && k.$comment && H(A), D(A), F.let(c.default.vErrors, null), F.let(c.default.errors, 0), I.unevaluated && h(A), C(A), K(A);
    });
  }
  function h(A) {
    const { gen: k, validateName: I } = A;
    A.evaluated = k.const("evaluated", (0, a._)`${I}.evaluated`), k.if((0, a._)`${A.evaluated}.dynamicProps`, () => k.assign((0, a._)`${A.evaluated}.props`, (0, a._)`undefined`)), k.if((0, a._)`${A.evaluated}.dynamicItems`, () => k.assign((0, a._)`${A.evaluated}.items`, (0, a._)`undefined`));
  }
  function l(A, k) {
    const I = typeof A == "object" && A[k.schemaId];
    return I && (k.code.source || k.code.process) ? (0, a._)`/*# sourceURL=${I} */` : a.nil;
  }
  function m(A, k) {
    if (f(A) && (S(A), $(A))) {
      E(A, k);
      return;
    }
    (0, e.boolOrEmptySchema)(A, k);
  }
  function $({ schema: A, self: k }) {
    if (typeof A == "boolean")
      return !A;
    for (const I in A)
      if (k.RULES.all[I])
        return !0;
    return !1;
  }
  function f(A) {
    return typeof A.schema != "boolean";
  }
  function E(A, k) {
    const { schema: I, gen: F, opts: U } = A;
    U.$comment && I.$comment && H(A), j(A), q(A);
    const G = F.const("_errs", c.default.errors);
    C(A, G), F.var(k, (0, a._)`${G} === ${c.default.errors}`);
  }
  function S(A) {
    (0, g.checkUnknownRules)(A), T(A);
  }
  function C(A, k) {
    if (A.opts.jtd)
      return ge(A, [], !1, k);
    const I = (0, r.getSchemaTypes)(A.schema), F = (0, r.coerceAndCheckDataType)(A, I);
    ge(A, I, !F, k);
  }
  function T(A) {
    const { schema: k, errSchemaPath: I, opts: F, self: U } = A;
    k.$ref && F.ignoreKeywordsWithRef && (0, g.schemaHasRulesButRef)(k, U.RULES) && U.logger.warn(`$ref: keywords ignored in schema at path "${I}"`);
  }
  function D(A) {
    const { schema: k, opts: I } = A;
    k.default !== void 0 && I.useDefaults && I.strictSchema && (0, g.checkStrictMode)(A, "default is ignored in the schema root");
  }
  function j(A) {
    const k = A.schema[A.opts.schemaId];
    k && (A.baseId = (0, d.resolveUrl)(A.opts.uriResolver, A.baseId, k));
  }
  function q(A) {
    if (A.schema.$async && !A.schemaEnv.$async)
      throw new Error("async schema in sync schema");
  }
  function H({ gen: A, schemaEnv: k, schema: I, errSchemaPath: F, opts: U }) {
    const G = I.$comment;
    if (U.$comment === !0)
      A.code((0, a._)`${c.default.self}.logger.log(${G})`);
    else if (typeof U.$comment == "function") {
      const ie = (0, a.str)`${F}/$comment`, ve = A.scopeValue("root", { ref: k.root });
      A.code((0, a._)`${c.default.self}.opts.$comment(${G}, ${ie}, ${ve}.schema)`);
    }
  }
  function K(A) {
    const { gen: k, schemaEnv: I, validateName: F, ValidationError: U, opts: G } = A;
    I.$async ? k.if((0, a._)`${c.default.errors} === 0`, () => k.return(c.default.data), () => k.throw((0, a._)`new ${U}(${c.default.vErrors})`)) : (k.assign((0, a._)`${F}.errors`, c.default.vErrors), G.unevaluated && ee(A), k.return((0, a._)`${c.default.errors} === 0`));
  }
  function ee({ gen: A, evaluated: k, props: I, items: F }) {
    I instanceof a.Name && A.assign((0, a._)`${k}.props`, I), F instanceof a.Name && A.assign((0, a._)`${k}.items`, F);
  }
  function ge(A, k, I, F) {
    const { gen: U, schema: G, data: ie, allErrors: ve, opts: fe, self: de } = A, { RULES: oe } = de;
    if (G.$ref && (fe.ignoreKeywordsWithRef || !(0, g.schemaHasRulesButRef)(G, oe))) {
      U.block(() => M(A, "$ref", oe.all.$ref.definition));
      return;
    }
    fe.jtd || Z(A, k), U.block(() => {
      for (const ye of oe.rules)
        Ve(ye);
      Ve(oe.post);
    });
    function Ve(ye) {
      (0, t.shouldUseGroup)(G, ye) && (ye.type ? (U.if((0, n.checkDataType)(ye.type, ie, fe.strictNumbers)), $e(A, ye), k.length === 1 && k[0] === ye.type && I && (U.else(), (0, n.reportTypeError)(A)), U.endIf()) : $e(A, ye), ve || U.if((0, a._)`${c.default.errors} === ${F || 0}`));
    }
  }
  function $e(A, k) {
    const { gen: I, schema: F, opts: { useDefaults: U } } = A;
    U && (0, i.assignDefaults)(A, k.type), I.block(() => {
      for (const G of k.rules)
        (0, t.shouldUseRule)(F, G) && M(A, G.keyword, G.definition, k.type);
    });
  }
  function Z(A, k) {
    A.schemaEnv.meta || !A.opts.strictTypes || (ke(A, k), A.opts.allowUnionTypes || L(A, k), R(A, A.dataTypes));
  }
  function ke(A, k) {
    if (k.length) {
      if (!A.dataTypes.length) {
        A.dataTypes = k;
        return;
      }
      k.forEach((I) => {
        O(A.dataTypes, I) || P(A, `type "${I}" not allowed by context "${A.dataTypes.join(",")}"`);
      }), b(A, k);
    }
  }
  function L(A, k) {
    k.length > 1 && !(k.length === 2 && k.includes("null")) && P(A, "use allowUnionTypes to allow union type keyword");
  }
  function R(A, k) {
    const I = A.self.RULES.all;
    for (const F in I) {
      const U = I[F];
      if (typeof U == "object" && (0, t.shouldUseRule)(A.schema, U)) {
        const { type: G } = U.definition;
        G.length && !G.some((ie) => x(k, ie)) && P(A, `missing type "${G.join(",")}" for keyword "${F}"`);
      }
    }
  }
  function x(A, k) {
    return A.includes(k) || k === "number" && A.includes("integer");
  }
  function O(A, k) {
    return A.includes(k) || k === "integer" && A.includes("number");
  }
  function b(A, k) {
    const I = [];
    for (const F of A.dataTypes)
      O(k, F) ? I.push(F) : k.includes("integer") && F === "number" && I.push("integer");
    A.dataTypes = I;
  }
  function P(A, k) {
    const I = A.schemaEnv.baseId + A.errSchemaPath;
    k += ` at "${I}" (strictTypes)`, (0, g.checkStrictMode)(A, k, A.opts.strictTypes);
  }
  class N {
    constructor(k, I, F) {
      if ((0, o.validateKeywordUsage)(k, I, F), this.gen = k.gen, this.allErrors = k.allErrors, this.keyword = F, this.data = k.data, this.schema = k.schema[F], this.$data = I.$data && k.opts.$data && this.schema && this.schema.$data, this.schemaValue = (0, g.schemaRefOrVal)(k, this.schema, F, this.$data), this.schemaType = I.schemaType, this.parentSchema = k.schema, this.params = {}, this.it = k, this.def = I, this.$data)
        this.schemaCode = k.gen.const("vSchema", Y(this.$data, k));
      else if (this.schemaCode = this.schemaValue, !(0, o.validSchemaType)(this.schema, I.schemaType, I.allowUndefined))
        throw new Error(`${F} value must be ${JSON.stringify(I.schemaType)}`);
      ("code" in I ? I.trackErrors : I.errors !== !1) && (this.errsCount = k.gen.const("_errs", c.default.errors));
    }
    result(k, I, F) {
      this.failResult((0, a.not)(k), I, F);
    }
    failResult(k, I, F) {
      this.gen.if(k), F ? F() : this.error(), I ? (this.gen.else(), I(), this.allErrors && this.gen.endIf()) : this.allErrors ? this.gen.endIf() : this.gen.else();
    }
    pass(k, I) {
      this.failResult((0, a.not)(k), void 0, I);
    }
    fail(k) {
      if (k === void 0) {
        this.error(), this.allErrors || this.gen.if(!1);
        return;
      }
      this.gen.if(k), this.error(), this.allErrors ? this.gen.endIf() : this.gen.else();
    }
    fail$data(k) {
      if (!this.$data)
        return this.fail(k);
      const { schemaCode: I } = this;
      this.fail((0, a._)`${I} !== undefined && (${(0, a.or)(this.invalid$data(), k)})`);
    }
    error(k, I, F) {
      if (I) {
        this.setParams(I), this._error(k, F), this.setParams({});
        return;
      }
      this._error(k, F);
    }
    _error(k, I) {
      (k ? v.reportExtraError : v.reportError)(this, this.def.error, I);
    }
    $dataError() {
      (0, v.reportError)(this, this.def.$dataError || v.keyword$DataError);
    }
    reset() {
      if (this.errsCount === void 0)
        throw new Error('add "trackErrors" to keyword definition');
      (0, v.resetErrorsCount)(this.gen, this.errsCount);
    }
    ok(k) {
      this.allErrors || this.gen.if(k);
    }
    setParams(k, I) {
      I ? Object.assign(this.params, k) : this.params = k;
    }
    block$data(k, I, F = a.nil) {
      this.gen.block(() => {
        this.check$data(k, F), I();
      });
    }
    check$data(k = a.nil, I = a.nil) {
      if (!this.$data)
        return;
      const { gen: F, schemaCode: U, schemaType: G, def: ie } = this;
      F.if((0, a.or)((0, a._)`${U} === undefined`, I)), k !== a.nil && F.assign(k, !0), (G.length || ie.validateSchema) && (F.elseIf(this.invalid$data()), this.$dataError(), k !== a.nil && F.assign(k, !1)), F.else();
    }
    invalid$data() {
      const { gen: k, schemaCode: I, schemaType: F, def: U, it: G } = this;
      return (0, a.or)(ie(), ve());
      function ie() {
        if (F.length) {
          if (!(I instanceof a.Name))
            throw new Error("ajv implementation error");
          const fe = Array.isArray(F) ? F : [F];
          return (0, a._)`${(0, n.checkDataTypes)(fe, I, G.opts.strictNumbers, n.DataType.Wrong)}`;
        }
        return a.nil;
      }
      function ve() {
        if (U.validateSchema) {
          const fe = k.scopeValue("validate$data", { ref: U.validateSchema });
          return (0, a._)`!${fe}(${I})`;
        }
        return a.nil;
      }
    }
    subschema(k, I) {
      const F = (0, s.getSubschema)(this.it, k);
      (0, s.extendSubschemaData)(F, this.it, k), (0, s.extendSubschemaMode)(F, k);
      const U = { ...this.it, ...F, items: void 0, props: void 0 };
      return m(U, I), U;
    }
    mergeEvaluated(k, I) {
      const { it: F, gen: U } = this;
      F.opts.unevaluated && (F.props !== !0 && k.props !== void 0 && (F.props = g.mergeEvaluated.props(U, k.props, F.props, I)), F.items !== !0 && k.items !== void 0 && (F.items = g.mergeEvaluated.items(U, k.items, F.items, I)));
    }
    mergeValidEvaluated(k, I) {
      const { it: F, gen: U } = this;
      if (F.opts.unevaluated && (F.props !== !0 || F.items !== !0))
        return U.if(I, () => this.mergeEvaluated(k, a.Name)), !0;
    }
  }
  Se.KeywordCxt = N;
  function M(A, k, I, F) {
    const U = new N(A, I, k);
    "code" in I ? I.code(U, F) : U.$data && I.validate ? (0, o.funcKeywordCode)(U, I) : "macro" in I ? (0, o.macroKeywordCode)(U, I) : (I.compile || I.validate) && (0, o.funcKeywordCode)(U, I);
  }
  const B = /^\/(?:[^~]|~0|~1)*$/, Q = /^([0-9]+)(#|\/(?:[^~]|~0|~1)*)?$/;
  function Y(A, { dataLevel: k, dataNames: I, dataPathArr: F }) {
    let U, G;
    if (A === "")
      return c.default.rootData;
    if (A[0] === "/") {
      if (!B.test(A))
        throw new Error(`Invalid JSON-pointer: ${A}`);
      U = A, G = c.default.rootData;
    } else {
      const de = Q.exec(A);
      if (!de)
        throw new Error(`Invalid JSON-pointer: ${A}`);
      const oe = +de[1];
      if (U = de[2], U === "#") {
        if (oe >= k)
          throw new Error(fe("property/index", oe));
        return F[k - oe];
      }
      if (oe > k)
        throw new Error(fe("data", oe));
      if (G = I[k - oe], !U)
        return G;
    }
    let ie = G;
    const ve = U.split("/");
    for (const de of ve)
      de && (G = (0, a._)`${G}${(0, a.getProperty)((0, g.unescapeJsonPointer)(de))}`, ie = (0, a._)`${ie} && ${G}`);
    return ie;
    function fe(de, oe) {
      return `Cannot access ${de} ${oe} levels up, current level is ${k}`;
    }
  }
  return Se.getData = Y, Se;
}
var pr = {}, Cn;
function Gt() {
  if (Cn) return pr;
  Cn = 1, Object.defineProperty(pr, "__esModule", { value: !0 });
  class e extends Error {
    constructor(t) {
      super("validation failed"), this.errors = t, this.ajv = this.validation = !0;
    }
  }
  return pr.default = e, pr;
}
var mr = {}, Tn;
function ft() {
  if (Tn) return mr;
  Tn = 1, Object.defineProperty(mr, "__esModule", { value: !0 });
  const e = /* @__PURE__ */ ct();
  class r extends Error {
    constructor(n, i, o, s) {
      super(s || `can't resolve reference ${o} from id ${i}`), this.missingRef = (0, e.resolveUrl)(n, i, o), this.missingSchema = (0, e.normalizeId)((0, e.getFullPath)(n, this.missingRef));
    }
  }
  return mr.default = r, mr;
}
var pe = {}, Nn;
function Wt() {
  if (Nn) return pe;
  Nn = 1, Object.defineProperty(pe, "__esModule", { value: !0 }), pe.resolveSchema = pe.getCompilingSchema = pe.resolveRef = pe.compileSchema = pe.SchemaEnv = void 0;
  const e = /* @__PURE__ */ W(), r = /* @__PURE__ */ Gt(), t = /* @__PURE__ */ xe(), n = /* @__PURE__ */ ct(), i = /* @__PURE__ */ J(), o = /* @__PURE__ */ ut();
  class s {
    constructor(h) {
      var l;
      this.refs = {}, this.dynamicAnchors = {};
      let m;
      typeof h.schema == "object" && (m = h.schema), this.schema = h.schema, this.schemaId = h.schemaId, this.root = h.root || this, this.baseId = (l = h.baseId) !== null && l !== void 0 ? l : (0, n.normalizeId)(m?.[h.schemaId || "$id"]), this.schemaPath = h.schemaPath, this.localRefs = h.localRefs, this.meta = h.meta, this.$async = m?.$async, this.refs = {};
    }
  }
  pe.SchemaEnv = s;
  function a(u) {
    const h = g.call(this, u);
    if (h)
      return h;
    const l = (0, n.getFullPath)(this.opts.uriResolver, u.root.baseId), { es5: m, lines: $ } = this.opts.code, { ownProperties: f } = this.opts, E = new e.CodeGen(this.scope, { es5: m, lines: $, ownProperties: f });
    let S;
    u.$async && (S = E.scopeValue("Error", {
      ref: r.default,
      code: (0, e._)`require("ajv/dist/runtime/validation_error").default`
    }));
    const C = E.scopeName("validate");
    u.validateName = C;
    const T = {
      gen: E,
      allErrors: this.opts.allErrors,
      data: t.default.data,
      parentData: t.default.parentData,
      parentDataProperty: t.default.parentDataProperty,
      dataNames: [t.default.data],
      dataPathArr: [e.nil],
      // TODO can its length be used as dataLevel if nil is removed?
      dataLevel: 0,
      dataTypes: [],
      definedProperties: /* @__PURE__ */ new Set(),
      topSchemaRef: E.scopeValue("schema", this.opts.code.source === !0 ? { ref: u.schema, code: (0, e.stringify)(u.schema) } : { ref: u.schema }),
      validateName: C,
      ValidationError: S,
      schema: u.schema,
      schemaEnv: u,
      rootId: l,
      baseId: u.baseId || l,
      schemaPath: e.nil,
      errSchemaPath: u.schemaPath || (this.opts.jtd ? "" : "#"),
      errorPath: (0, e._)`""`,
      opts: this.opts,
      self: this
    };
    let D;
    try {
      this._compilations.add(u), (0, o.validateFunctionCode)(T), E.optimize(this.opts.code.optimize);
      const j = E.toString();
      D = `${E.scopeRefs(t.default.scope)}return ${j}`, this.opts.code.process && (D = this.opts.code.process(D, u));
      const H = new Function(`${t.default.self}`, `${t.default.scope}`, D)(this, this.scope.get());
      if (this.scope.value(C, { ref: H }), H.errors = null, H.schema = u.schema, H.schemaEnv = u, u.$async && (H.$async = !0), this.opts.code.source === !0 && (H.source = { validateName: C, validateCode: j, scopeValues: E._values }), this.opts.unevaluated) {
        const { props: K, items: ee } = T;
        H.evaluated = {
          props: K instanceof e.Name ? void 0 : K,
          items: ee instanceof e.Name ? void 0 : ee,
          dynamicProps: K instanceof e.Name,
          dynamicItems: ee instanceof e.Name
        }, H.source && (H.source.evaluated = (0, e.stringify)(H.evaluated));
      }
      return u.validate = H, u;
    } catch (j) {
      throw delete u.validate, delete u.validateName, D && this.logger.error("Error compiling schema, function code:", D), j;
    } finally {
      this._compilations.delete(u);
    }
  }
  pe.compileSchema = a;
  function c(u, h, l) {
    var m;
    l = (0, n.resolveUrl)(this.opts.uriResolver, h, l);
    const $ = u.refs[l];
    if ($)
      return $;
    let f = p.call(this, u, l);
    if (f === void 0) {
      const E = (m = u.localRefs) === null || m === void 0 ? void 0 : m[l], { schemaId: S } = this.opts;
      E && (f = new s({ schema: E, schemaId: S, root: u, baseId: h }));
    }
    if (f !== void 0)
      return u.refs[l] = d.call(this, f);
  }
  pe.resolveRef = c;
  function d(u) {
    return (0, n.inlineRef)(u.schema, this.opts.inlineRefs) ? u.schema : u.validate ? u : a.call(this, u);
  }
  function g(u) {
    for (const h of this._compilations)
      if (v(h, u))
        return h;
  }
  pe.getCompilingSchema = g;
  function v(u, h) {
    return u.schema === h.schema && u.root === h.root && u.baseId === h.baseId;
  }
  function p(u, h) {
    let l;
    for (; typeof (l = this.refs[h]) == "string"; )
      h = l;
    return l || this.schemas[h] || y.call(this, u, h);
  }
  function y(u, h) {
    const l = this.opts.uriResolver.parse(h), m = (0, n._getFullPath)(this.opts.uriResolver, l);
    let $ = (0, n.getFullPath)(this.opts.uriResolver, u.baseId, void 0);
    if (Object.keys(u.schema).length > 0 && m === $)
      return w.call(this, l, u);
    const f = (0, n.normalizeId)(m), E = this.refs[f] || this.schemas[f];
    if (typeof E == "string") {
      const S = y.call(this, u, E);
      return typeof S?.schema != "object" ? void 0 : w.call(this, l, S);
    }
    if (typeof E?.schema == "object") {
      if (E.validate || a.call(this, E), f === (0, n.normalizeId)(h)) {
        const { schema: S } = E, { schemaId: C } = this.opts, T = S[C];
        return T && ($ = (0, n.resolveUrl)(this.opts.uriResolver, $, T)), new s({ schema: S, schemaId: C, root: u, baseId: $ });
      }
      return w.call(this, l, E);
    }
  }
  pe.resolveSchema = y;
  const _ = /* @__PURE__ */ new Set([
    "properties",
    "patternProperties",
    "enum",
    "dependencies",
    "definitions"
  ]);
  function w(u, { baseId: h, schema: l, root: m }) {
    var $;
    if ((($ = u.fragment) === null || $ === void 0 ? void 0 : $[0]) !== "/")
      return;
    for (const S of u.fragment.slice(1).split("/")) {
      if (typeof l == "boolean")
        return;
      const C = l[(0, i.unescapeFragment)(S)];
      if (C === void 0)
        return;
      l = C;
      const T = typeof l == "object" && l[this.opts.schemaId];
      !_.has(S) && T && (h = (0, n.resolveUrl)(this.opts.uriResolver, h, T));
    }
    let f;
    if (typeof l != "boolean" && l.$ref && !(0, i.schemaHasRulesButRef)(l, this.RULES)) {
      const S = (0, n.resolveUrl)(this.opts.uriResolver, h, l.$ref);
      f = y.call(this, m, S);
    }
    const { schemaId: E } = this.opts;
    if (f = f || new s({ schema: l, schemaId: E, root: m, baseId: h }), f.schema !== f.root.schema)
      return f;
  }
  return pe;
}
const js = "https://raw.githubusercontent.com/ajv-validator/ajv/master/lib/refs/data.json#", Ls = "Meta-schema for $data reference (JSON AnySchema extension proposal)", Fs = "object", Ms = ["$data"], qs = { $data: { type: "string", anyOf: [{ format: "relative-json-pointer" }, { format: "json-pointer" }] } }, Us = !1, Bs = {
  $id: js,
  description: Ls,
  type: Fs,
  required: Ms,
  properties: qs,
  additionalProperties: Us
};
var gr = {}, nr = { exports: {} }, St, In;
function ao() {
  if (In) return St;
  In = 1;
  const e = RegExp.prototype.test.bind(/^[\da-f]{8}-[\da-f]{4}-[\da-f]{4}-[\da-f]{4}-[\da-f]{12}$/iu), r = RegExp.prototype.test.bind(/^(?:(?:25[0-5]|2[0-4]\d|1\d{2}|[1-9]\d|\d)\.){3}(?:25[0-5]|2[0-4]\d|1\d{2}|[1-9]\d|\d)$/u);
  function t(p) {
    let y = "", _ = 0, w = 0;
    for (w = 0; w < p.length; w++)
      if (_ = p[w].charCodeAt(0), _ !== 48) {
        if (!(_ >= 48 && _ <= 57 || _ >= 65 && _ <= 70 || _ >= 97 && _ <= 102))
          return "";
        y += p[w];
        break;
      }
    for (w += 1; w < p.length; w++) {
      if (_ = p[w].charCodeAt(0), !(_ >= 48 && _ <= 57 || _ >= 65 && _ <= 70 || _ >= 97 && _ <= 102))
        return "";
      y += p[w];
    }
    return y;
  }
  const n = RegExp.prototype.test.bind(/[^!"$&'()*+,\-.;=_`a-z{}~]/u);
  function i(p) {
    return p.length = 0, !0;
  }
  function o(p, y, _) {
    if (p.length) {
      const w = t(p);
      if (w !== "")
        y.push(w);
      else
        return _.error = !0, !1;
      p.length = 0;
    }
    return !0;
  }
  function s(p) {
    let y = 0;
    const _ = { error: !1, address: "", zone: "" }, w = [], u = [];
    let h = !1, l = !1, m = o;
    for (let $ = 0; $ < p.length; $++) {
      const f = p[$];
      if (!(f === "[" || f === "]"))
        if (f === ":") {
          if (h === !0 && (l = !0), !m(u, w, _))
            break;
          if (++y > 7) {
            _.error = !0;
            break;
          }
          $ > 0 && p[$ - 1] === ":" && (h = !0), w.push(":");
          continue;
        } else if (f === "%") {
          if (!m(u, w, _))
            break;
          m = i;
        } else {
          u.push(f);
          continue;
        }
    }
    return u.length && (m === i ? _.zone = u.join("") : l ? w.push(u.join("")) : w.push(t(u))), _.address = w.join(""), _;
  }
  function a(p) {
    if (c(p, ":") < 2)
      return { host: p, isIPV6: !1 };
    const y = s(p);
    if (y.error)
      return { host: p, isIPV6: !1 };
    {
      let _ = y.address, w = y.address;
      return y.zone && (_ += "%" + y.zone, w += "%25" + y.zone), { host: _, isIPV6: !0, escapedHost: w };
    }
  }
  function c(p, y) {
    let _ = 0;
    for (let w = 0; w < p.length; w++)
      p[w] === y && _++;
    return _;
  }
  function d(p) {
    let y = p;
    const _ = [];
    let w = -1, u = 0;
    for (; u = y.length; ) {
      if (u === 1) {
        if (y === ".")
          break;
        if (y === "/") {
          _.push("/");
          break;
        } else {
          _.push(y);
          break;
        }
      } else if (u === 2) {
        if (y[0] === ".") {
          if (y[1] === ".")
            break;
          if (y[1] === "/") {
            y = y.slice(2);
            continue;
          }
        } else if (y[0] === "/" && (y[1] === "." || y[1] === "/")) {
          _.push("/");
          break;
        }
      } else if (u === 3 && y === "/..") {
        _.length !== 0 && _.pop(), _.push("/");
        break;
      }
      if (y[0] === ".") {
        if (y[1] === ".") {
          if (y[2] === "/") {
            y = y.slice(3);
            continue;
          }
        } else if (y[1] === "/") {
          y = y.slice(2);
          continue;
        }
      } else if (y[0] === "/" && y[1] === ".") {
        if (y[2] === "/") {
          y = y.slice(2);
          continue;
        } else if (y[2] === "." && y[3] === "/") {
          y = y.slice(3), _.length !== 0 && _.pop();
          continue;
        }
      }
      if ((w = y.indexOf("/", 1)) === -1) {
        _.push(y);
        break;
      } else
        _.push(y.slice(0, w)), y = y.slice(w);
    }
    return _.join("");
  }
  function g(p, y) {
    const _ = y !== !0 ? escape : unescape;
    return p.scheme !== void 0 && (p.scheme = _(p.scheme)), p.userinfo !== void 0 && (p.userinfo = _(p.userinfo)), p.host !== void 0 && (p.host = _(p.host)), p.path !== void 0 && (p.path = _(p.path)), p.query !== void 0 && (p.query = _(p.query)), p.fragment !== void 0 && (p.fragment = _(p.fragment)), p;
  }
  function v(p) {
    const y = [];
    if (p.userinfo !== void 0 && (y.push(p.userinfo), y.push("@")), p.host !== void 0) {
      let _ = unescape(p.host);
      if (!r(_)) {
        const w = a(_);
        w.isIPV6 === !0 ? _ = `[${w.escapedHost}]` : _ = p.host;
      }
      y.push(_);
    }
    return (typeof p.port == "number" || typeof p.port == "string") && (y.push(":"), y.push(String(p.port))), y.length ? y.join("") : void 0;
  }
  return St = {
    nonSimpleDomain: n,
    recomposeAuthority: v,
    normalizeComponentEncoding: g,
    removeDotSegments: d,
    isIPv4: r,
    isUUID: e,
    normalizeIPv6: a,
    stringArrayToHexStripped: t
  }, St;
}
var Pt, xn;
function Vs() {
  if (xn) return Pt;
  xn = 1;
  const { isUUID: e } = ao(), r = /([\da-z][\d\-a-z]{0,31}):((?:[\w!$'()*+,\-.:;=@]|%[\da-f]{2})+)/iu, t = (
    /** @type {const} */
    [
      "http",
      "https",
      "ws",
      "wss",
      "urn",
      "urn:uuid"
    ]
  );
  function n(f) {
    return t.indexOf(
      /** @type {*} */
      f
    ) !== -1;
  }
  function i(f) {
    return f.secure === !0 ? !0 : f.secure === !1 ? !1 : f.scheme ? f.scheme.length === 3 && (f.scheme[0] === "w" || f.scheme[0] === "W") && (f.scheme[1] === "s" || f.scheme[1] === "S") && (f.scheme[2] === "s" || f.scheme[2] === "S") : !1;
  }
  function o(f) {
    return f.host || (f.error = f.error || "HTTP URIs must have a host."), f;
  }
  function s(f) {
    const E = String(f.scheme).toLowerCase() === "https";
    return (f.port === (E ? 443 : 80) || f.port === "") && (f.port = void 0), f.path || (f.path = "/"), f;
  }
  function a(f) {
    return f.secure = i(f), f.resourceName = (f.path || "/") + (f.query ? "?" + f.query : ""), f.path = void 0, f.query = void 0, f;
  }
  function c(f) {
    if ((f.port === (i(f) ? 443 : 80) || f.port === "") && (f.port = void 0), typeof f.secure == "boolean" && (f.scheme = f.secure ? "wss" : "ws", f.secure = void 0), f.resourceName) {
      const [E, S] = f.resourceName.split("?");
      f.path = E && E !== "/" ? E : void 0, f.query = S, f.resourceName = void 0;
    }
    return f.fragment = void 0, f;
  }
  function d(f, E) {
    if (!f.path)
      return f.error = "URN can not be parsed", f;
    const S = f.path.match(r);
    if (S) {
      const C = E.scheme || f.scheme || "urn";
      f.nid = S[1].toLowerCase(), f.nss = S[2];
      const T = `${C}:${E.nid || f.nid}`, D = $(T);
      f.path = void 0, D && (f = D.parse(f, E));
    } else
      f.error = f.error || "URN can not be parsed.";
    return f;
  }
  function g(f, E) {
    if (f.nid === void 0)
      throw new Error("URN without nid cannot be serialized");
    const S = E.scheme || f.scheme || "urn", C = f.nid.toLowerCase(), T = `${S}:${E.nid || C}`, D = $(T);
    D && (f = D.serialize(f, E));
    const j = f, q = f.nss;
    return j.path = `${C || E.nid}:${q}`, E.skipEscape = !0, j;
  }
  function v(f, E) {
    const S = f;
    return S.uuid = S.nss, S.nss = void 0, !E.tolerant && (!S.uuid || !e(S.uuid)) && (S.error = S.error || "UUID is not valid."), S;
  }
  function p(f) {
    const E = f;
    return E.nss = (f.uuid || "").toLowerCase(), E;
  }
  const y = (
    /** @type {SchemeHandler} */
    {
      scheme: "http",
      domainHost: !0,
      parse: o,
      serialize: s
    }
  ), _ = (
    /** @type {SchemeHandler} */
    {
      scheme: "https",
      domainHost: y.domainHost,
      parse: o,
      serialize: s
    }
  ), w = (
    /** @type {SchemeHandler} */
    {
      scheme: "ws",
      domainHost: !0,
      parse: a,
      serialize: c
    }
  ), u = (
    /** @type {SchemeHandler} */
    {
      scheme: "wss",
      domainHost: w.domainHost,
      parse: w.parse,
      serialize: w.serialize
    }
  ), m = (
    /** @type {Record<SchemeName, SchemeHandler>} */
    {
      http: y,
      https: _,
      ws: w,
      wss: u,
      urn: (
        /** @type {SchemeHandler} */
        {
          scheme: "urn",
          parse: d,
          serialize: g,
          skipNormalize: !0
        }
      ),
      "urn:uuid": (
        /** @type {SchemeHandler} */
        {
          scheme: "urn:uuid",
          parse: v,
          serialize: p,
          skipNormalize: !0
        }
      )
    }
  );
  Object.setPrototypeOf(m, null);
  function $(f) {
    return f && (m[
      /** @type {SchemeName} */
      f
    ] || m[
      /** @type {SchemeName} */
      f.toLowerCase()
    ]) || void 0;
  }
  return Pt = {
    wsIsSecure: i,
    SCHEMES: m,
    isValidSchemeName: n,
    getSchemeHandler: $
  }, Pt;
}
var Dn;
function Hs() {
  if (Dn) return nr.exports;
  Dn = 1;
  const { normalizeIPv6: e, removeDotSegments: r, recomposeAuthority: t, normalizeComponentEncoding: n, isIPv4: i, nonSimpleDomain: o } = ao(), { SCHEMES: s, getSchemeHandler: a } = Vs();
  function c(u, h) {
    return typeof u == "string" ? u = /** @type {T} */
    p(_(u, h), h) : typeof u == "object" && (u = /** @type {T} */
    _(p(u, h), h)), u;
  }
  function d(u, h, l) {
    const m = l ? Object.assign({ scheme: "null" }, l) : { scheme: "null" }, $ = g(_(u, m), _(h, m), m, !0);
    return m.skipEscape = !0, p($, m);
  }
  function g(u, h, l, m) {
    const $ = {};
    return m || (u = _(p(u, l), l), h = _(p(h, l), l)), l = l || {}, !l.tolerant && h.scheme ? ($.scheme = h.scheme, $.userinfo = h.userinfo, $.host = h.host, $.port = h.port, $.path = r(h.path || ""), $.query = h.query) : (h.userinfo !== void 0 || h.host !== void 0 || h.port !== void 0 ? ($.userinfo = h.userinfo, $.host = h.host, $.port = h.port, $.path = r(h.path || ""), $.query = h.query) : (h.path ? (h.path[0] === "/" ? $.path = r(h.path) : ((u.userinfo !== void 0 || u.host !== void 0 || u.port !== void 0) && !u.path ? $.path = "/" + h.path : u.path ? $.path = u.path.slice(0, u.path.lastIndexOf("/") + 1) + h.path : $.path = h.path, $.path = r($.path)), $.query = h.query) : ($.path = u.path, h.query !== void 0 ? $.query = h.query : $.query = u.query), $.userinfo = u.userinfo, $.host = u.host, $.port = u.port), $.scheme = u.scheme), $.fragment = h.fragment, $;
  }
  function v(u, h, l) {
    return typeof u == "string" ? (u = unescape(u), u = p(n(_(u, l), !0), { ...l, skipEscape: !0 })) : typeof u == "object" && (u = p(n(u, !0), { ...l, skipEscape: !0 })), typeof h == "string" ? (h = unescape(h), h = p(n(_(h, l), !0), { ...l, skipEscape: !0 })) : typeof h == "object" && (h = p(n(h, !0), { ...l, skipEscape: !0 })), u.toLowerCase() === h.toLowerCase();
  }
  function p(u, h) {
    const l = {
      host: u.host,
      scheme: u.scheme,
      userinfo: u.userinfo,
      port: u.port,
      path: u.path,
      query: u.query,
      nid: u.nid,
      nss: u.nss,
      uuid: u.uuid,
      fragment: u.fragment,
      reference: u.reference,
      resourceName: u.resourceName,
      secure: u.secure,
      error: ""
    }, m = Object.assign({}, h), $ = [], f = a(m.scheme || l.scheme);
    f && f.serialize && f.serialize(l, m), l.path !== void 0 && (m.skipEscape ? l.path = unescape(l.path) : (l.path = escape(l.path), l.scheme !== void 0 && (l.path = l.path.split("%3A").join(":")))), m.reference !== "suffix" && l.scheme && $.push(l.scheme, ":");
    const E = t(l);
    if (E !== void 0 && (m.reference !== "suffix" && $.push("//"), $.push(E), l.path && l.path[0] !== "/" && $.push("/")), l.path !== void 0) {
      let S = l.path;
      !m.absolutePath && (!f || !f.absolutePath) && (S = r(S)), E === void 0 && S[0] === "/" && S[1] === "/" && (S = "/%2F" + S.slice(2)), $.push(S);
    }
    return l.query !== void 0 && $.push("?", l.query), l.fragment !== void 0 && $.push("#", l.fragment), $.join("");
  }
  const y = /^(?:([^#/:?]+):)?(?:\/\/((?:([^#/?@]*)@)?(\[[^#/?\]]+\]|[^#/:?]*)(?::(\d*))?))?([^#?]*)(?:\?([^#]*))?(?:#((?:.|[\n\r])*))?/u;
  function _(u, h) {
    const l = Object.assign({}, h), m = {
      scheme: void 0,
      userinfo: void 0,
      host: "",
      port: void 0,
      path: "",
      query: void 0,
      fragment: void 0
    };
    let $ = !1;
    l.reference === "suffix" && (l.scheme ? u = l.scheme + ":" + u : u = "//" + u);
    const f = u.match(y);
    if (f) {
      if (m.scheme = f[1], m.userinfo = f[3], m.host = f[4], m.port = parseInt(f[5], 10), m.path = f[6] || "", m.query = f[7], m.fragment = f[8], isNaN(m.port) && (m.port = f[5]), m.host)
        if (i(m.host) === !1) {
          const C = e(m.host);
          m.host = C.host.toLowerCase(), $ = C.isIPV6;
        } else
          $ = !0;
      m.scheme === void 0 && m.userinfo === void 0 && m.host === void 0 && m.port === void 0 && m.query === void 0 && !m.path ? m.reference = "same-document" : m.scheme === void 0 ? m.reference = "relative" : m.fragment === void 0 ? m.reference = "absolute" : m.reference = "uri", l.reference && l.reference !== "suffix" && l.reference !== m.reference && (m.error = m.error || "URI is not a " + l.reference + " reference.");
      const E = a(l.scheme || m.scheme);
      if (!l.unicodeSupport && (!E || !E.unicodeSupport) && m.host && (l.domainHost || E && E.domainHost) && $ === !1 && o(m.host))
        try {
          m.host = URL.domainToASCII(m.host.toLowerCase());
        } catch (S) {
          m.error = m.error || "Host's domain name can not be converted to ASCII: " + S;
        }
      (!E || E && !E.skipNormalize) && (u.indexOf("%") !== -1 && (m.scheme !== void 0 && (m.scheme = unescape(m.scheme)), m.host !== void 0 && (m.host = unescape(m.host))), m.path && (m.path = escape(unescape(m.path))), m.fragment && (m.fragment = encodeURI(decodeURIComponent(m.fragment)))), E && E.parse && E.parse(m, l);
    } else
      m.error = m.error || "URI can not be parsed.";
    return m;
  }
  const w = {
    SCHEMES: s,
    normalize: c,
    resolve: d,
    resolveComponent: g,
    equal: v,
    serialize: p,
    parse: _
  };
  return nr.exports = w, nr.exports.default = w, nr.exports.fastUri = w, nr.exports;
}
var jn;
function Ks() {
  if (jn) return gr;
  jn = 1, Object.defineProperty(gr, "__esModule", { value: !0 });
  const e = Hs();
  return e.code = 'require("ajv/dist/runtime/uri").default', gr.default = e, gr;
}
var Ln;
function zs() {
  return Ln || (Ln = 1, (function(e) {
    Object.defineProperty(e, "__esModule", { value: !0 }), e.CodeGen = e.Name = e.nil = e.stringify = e.str = e._ = e.KeywordCxt = void 0;
    var r = /* @__PURE__ */ ut();
    Object.defineProperty(e, "KeywordCxt", { enumerable: !0, get: function() {
      return r.KeywordCxt;
    } });
    var t = /* @__PURE__ */ W();
    Object.defineProperty(e, "_", { enumerable: !0, get: function() {
      return t._;
    } }), Object.defineProperty(e, "str", { enumerable: !0, get: function() {
      return t.str;
    } }), Object.defineProperty(e, "stringify", { enumerable: !0, get: function() {
      return t.stringify;
    } }), Object.defineProperty(e, "nil", { enumerable: !0, get: function() {
      return t.nil;
    } }), Object.defineProperty(e, "Name", { enumerable: !0, get: function() {
      return t.Name;
    } }), Object.defineProperty(e, "CodeGen", { enumerable: !0, get: function() {
      return t.CodeGen;
    } });
    const n = /* @__PURE__ */ Gt(), i = /* @__PURE__ */ ft(), o = /* @__PURE__ */ io(), s = /* @__PURE__ */ Wt(), a = /* @__PURE__ */ W(), c = /* @__PURE__ */ ct(), d = /* @__PURE__ */ Zr(), g = /* @__PURE__ */ J(), v = Bs, p = /* @__PURE__ */ Ks(), y = (L, R) => new RegExp(L, R);
    y.code = "new RegExp";
    const _ = ["removeAdditional", "useDefaults", "coerceTypes"], w = /* @__PURE__ */ new Set([
      "validate",
      "serialize",
      "parse",
      "wrapper",
      "root",
      "schema",
      "keyword",
      "pattern",
      "formats",
      "validate$data",
      "func",
      "obj",
      "Error"
    ]), u = {
      errorDataPath: "",
      format: "`validateFormats: false` can be used instead.",
      nullable: '"nullable" keyword is supported by default.',
      jsonPointers: "Deprecated jsPropertySyntax can be used instead.",
      extendRefs: "Deprecated ignoreKeywordsWithRef can be used instead.",
      missingRefs: "Pass empty schema with $id that should be ignored to ajv.addSchema.",
      processCode: "Use option `code: {process: (code, schemaEnv: object) => string}`",
      sourceCode: "Use option `code: {source: true}`",
      strictDefaults: "It is default now, see option `strict`.",
      strictKeywords: "It is default now, see option `strict`.",
      uniqueItems: '"uniqueItems" keyword is always validated.',
      unknownFormats: "Disable strict mode or pass `true` to `ajv.addFormat` (or `formats` option).",
      cache: "Map is used as cache, schema object as key.",
      serialize: "Map is used as cache, schema object as key.",
      ajvErrors: "It is default now."
    }, h = {
      ignoreKeywordsWithRef: "",
      jsPropertySyntax: "",
      unicode: '"minLength"/"maxLength" account for unicode characters by default.'
    }, l = 200;
    function m(L) {
      var R, x, O, b, P, N, M, B, Q, Y, A, k, I, F, U, G, ie, ve, fe, de, oe, Ve, ye, pt, mt;
      const rr = L.strict, gt = (R = L.code) === null || R === void 0 ? void 0 : R.optimize, cn = gt === !0 || gt === void 0 ? 1 : gt || 0, un = (O = (x = L.code) === null || x === void 0 ? void 0 : x.regExp) !== null && O !== void 0 ? O : y, bs = (b = L.uriResolver) !== null && b !== void 0 ? b : p.default;
      return {
        strictSchema: (N = (P = L.strictSchema) !== null && P !== void 0 ? P : rr) !== null && N !== void 0 ? N : !0,
        strictNumbers: (B = (M = L.strictNumbers) !== null && M !== void 0 ? M : rr) !== null && B !== void 0 ? B : !0,
        strictTypes: (Y = (Q = L.strictTypes) !== null && Q !== void 0 ? Q : rr) !== null && Y !== void 0 ? Y : "log",
        strictTuples: (k = (A = L.strictTuples) !== null && A !== void 0 ? A : rr) !== null && k !== void 0 ? k : "log",
        strictRequired: (F = (I = L.strictRequired) !== null && I !== void 0 ? I : rr) !== null && F !== void 0 ? F : !1,
        code: L.code ? { ...L.code, optimize: cn, regExp: un } : { optimize: cn, regExp: un },
        loopRequired: (U = L.loopRequired) !== null && U !== void 0 ? U : l,
        loopEnum: (G = L.loopEnum) !== null && G !== void 0 ? G : l,
        meta: (ie = L.meta) !== null && ie !== void 0 ? ie : !0,
        messages: (ve = L.messages) !== null && ve !== void 0 ? ve : !0,
        inlineRefs: (fe = L.inlineRefs) !== null && fe !== void 0 ? fe : !0,
        schemaId: (de = L.schemaId) !== null && de !== void 0 ? de : "$id",
        addUsedSchema: (oe = L.addUsedSchema) !== null && oe !== void 0 ? oe : !0,
        validateSchema: (Ve = L.validateSchema) !== null && Ve !== void 0 ? Ve : !0,
        validateFormats: (ye = L.validateFormats) !== null && ye !== void 0 ? ye : !0,
        unicodeRegExp: (pt = L.unicodeRegExp) !== null && pt !== void 0 ? pt : !0,
        int32range: (mt = L.int32range) !== null && mt !== void 0 ? mt : !0,
        uriResolver: bs
      };
    }
    class $ {
      constructor(R = {}) {
        this.schemas = {}, this.refs = {}, this.formats = {}, this._compilations = /* @__PURE__ */ new Set(), this._loading = {}, this._cache = /* @__PURE__ */ new Map(), R = this.opts = { ...R, ...m(R) };
        const { es5: x, lines: O } = this.opts.code;
        this.scope = new a.ValueScope({ scope: {}, prefixes: w, es5: x, lines: O }), this.logger = q(R.logger);
        const b = R.validateFormats;
        R.validateFormats = !1, this.RULES = (0, o.getRules)(), f.call(this, u, R, "NOT SUPPORTED"), f.call(this, h, R, "DEPRECATED", "warn"), this._metaOpts = D.call(this), R.formats && C.call(this), this._addVocabularies(), this._addDefaultMetaSchema(), R.keywords && T.call(this, R.keywords), typeof R.meta == "object" && this.addMetaSchema(R.meta), S.call(this), R.validateFormats = b;
      }
      _addVocabularies() {
        this.addKeyword("$async");
      }
      _addDefaultMetaSchema() {
        const { $data: R, meta: x, schemaId: O } = this.opts;
        let b = v;
        O === "id" && (b = { ...v }, b.id = b.$id, delete b.$id), x && R && this.addMetaSchema(b, b[O], !1);
      }
      defaultMeta() {
        const { meta: R, schemaId: x } = this.opts;
        return this.opts.defaultMeta = typeof R == "object" ? R[x] || R : void 0;
      }
      validate(R, x) {
        let O;
        if (typeof R == "string") {
          if (O = this.getSchema(R), !O)
            throw new Error(`no schema with key or ref "${R}"`);
        } else
          O = this.compile(R);
        const b = O(x);
        return "$async" in O || (this.errors = O.errors), b;
      }
      compile(R, x) {
        const O = this._addSchema(R, x);
        return O.validate || this._compileSchemaEnv(O);
      }
      compileAsync(R, x) {
        if (typeof this.opts.loadSchema != "function")
          throw new Error("options.loadSchema should be a function");
        const { loadSchema: O } = this.opts;
        return b.call(this, R, x);
        async function b(Y, A) {
          await P.call(this, Y.$schema);
          const k = this._addSchema(Y, A);
          return k.validate || N.call(this, k);
        }
        async function P(Y) {
          Y && !this.getSchema(Y) && await b.call(this, { $ref: Y }, !0);
        }
        async function N(Y) {
          try {
            return this._compileSchemaEnv(Y);
          } catch (A) {
            if (!(A instanceof i.default))
              throw A;
            return M.call(this, A), await B.call(this, A.missingSchema), N.call(this, Y);
          }
        }
        function M({ missingSchema: Y, missingRef: A }) {
          if (this.refs[Y])
            throw new Error(`AnySchema ${Y} is loaded but ${A} cannot be resolved`);
        }
        async function B(Y) {
          const A = await Q.call(this, Y);
          this.refs[Y] || await P.call(this, A.$schema), this.refs[Y] || this.addSchema(A, Y, x);
        }
        async function Q(Y) {
          const A = this._loading[Y];
          if (A)
            return A;
          try {
            return await (this._loading[Y] = O(Y));
          } finally {
            delete this._loading[Y];
          }
        }
      }
      // Adds schema to the instance
      addSchema(R, x, O, b = this.opts.validateSchema) {
        if (Array.isArray(R)) {
          for (const N of R)
            this.addSchema(N, void 0, O, b);
          return this;
        }
        let P;
        if (typeof R == "object") {
          const { schemaId: N } = this.opts;
          if (P = R[N], P !== void 0 && typeof P != "string")
            throw new Error(`schema ${N} must be string`);
        }
        return x = (0, c.normalizeId)(x || P), this._checkUnique(x), this.schemas[x] = this._addSchema(R, O, x, b, !0), this;
      }
      // Add schema that will be used to validate other schemas
      // options in META_IGNORE_OPTIONS are alway set to false
      addMetaSchema(R, x, O = this.opts.validateSchema) {
        return this.addSchema(R, x, !0, O), this;
      }
      //  Validate schema against its meta-schema
      validateSchema(R, x) {
        if (typeof R == "boolean")
          return !0;
        let O;
        if (O = R.$schema, O !== void 0 && typeof O != "string")
          throw new Error("$schema must be a string");
        if (O = O || this.opts.defaultMeta || this.defaultMeta(), !O)
          return this.logger.warn("meta-schema not available"), this.errors = null, !0;
        const b = this.validate(O, R);
        if (!b && x) {
          const P = "schema is invalid: " + this.errorsText();
          if (this.opts.validateSchema === "log")
            this.logger.error(P);
          else
            throw new Error(P);
        }
        return b;
      }
      // Get compiled schema by `key` or `ref`.
      // (`key` that was passed to `addSchema` or full schema reference - `schema.$id` or resolved id)
      getSchema(R) {
        let x;
        for (; typeof (x = E.call(this, R)) == "string"; )
          R = x;
        if (x === void 0) {
          const { schemaId: O } = this.opts, b = new s.SchemaEnv({ schema: {}, schemaId: O });
          if (x = s.resolveSchema.call(this, b, R), !x)
            return;
          this.refs[R] = x;
        }
        return x.validate || this._compileSchemaEnv(x);
      }
      // Remove cached schema(s).
      // If no parameter is passed all schemas but meta-schemas are removed.
      // If RegExp is passed all schemas with key/id matching pattern but meta-schemas are removed.
      // Even if schema is referenced by other schemas it still can be removed as other schemas have local references.
      removeSchema(R) {
        if (R instanceof RegExp)
          return this._removeAllSchemas(this.schemas, R), this._removeAllSchemas(this.refs, R), this;
        switch (typeof R) {
          case "undefined":
            return this._removeAllSchemas(this.schemas), this._removeAllSchemas(this.refs), this._cache.clear(), this;
          case "string": {
            const x = E.call(this, R);
            return typeof x == "object" && this._cache.delete(x.schema), delete this.schemas[R], delete this.refs[R], this;
          }
          case "object": {
            const x = R;
            this._cache.delete(x);
            let O = R[this.opts.schemaId];
            return O && (O = (0, c.normalizeId)(O), delete this.schemas[O], delete this.refs[O]), this;
          }
          default:
            throw new Error("ajv.removeSchema: invalid parameter");
        }
      }
      // add "vocabulary" - a collection of keywords
      addVocabulary(R) {
        for (const x of R)
          this.addKeyword(x);
        return this;
      }
      addKeyword(R, x) {
        let O;
        if (typeof R == "string")
          O = R, typeof x == "object" && (this.logger.warn("these parameters are deprecated, see docs for addKeyword"), x.keyword = O);
        else if (typeof R == "object" && x === void 0) {
          if (x = R, O = x.keyword, Array.isArray(O) && !O.length)
            throw new Error("addKeywords: keyword must be string or non-empty array");
        } else
          throw new Error("invalid addKeywords parameters");
        if (K.call(this, O, x), !x)
          return (0, g.eachItem)(O, (P) => ee.call(this, P)), this;
        $e.call(this, x);
        const b = {
          ...x,
          type: (0, d.getJSONTypes)(x.type),
          schemaType: (0, d.getJSONTypes)(x.schemaType)
        };
        return (0, g.eachItem)(O, b.type.length === 0 ? (P) => ee.call(this, P, b) : (P) => b.type.forEach((N) => ee.call(this, P, b, N))), this;
      }
      getKeyword(R) {
        const x = this.RULES.all[R];
        return typeof x == "object" ? x.definition : !!x;
      }
      // Remove keyword
      removeKeyword(R) {
        const { RULES: x } = this;
        delete x.keywords[R], delete x.all[R];
        for (const O of x.rules) {
          const b = O.rules.findIndex((P) => P.keyword === R);
          b >= 0 && O.rules.splice(b, 1);
        }
        return this;
      }
      // Add format
      addFormat(R, x) {
        return typeof x == "string" && (x = new RegExp(x)), this.formats[R] = x, this;
      }
      errorsText(R = this.errors, { separator: x = ", ", dataVar: O = "data" } = {}) {
        return !R || R.length === 0 ? "No errors" : R.map((b) => `${O}${b.instancePath} ${b.message}`).reduce((b, P) => b + x + P);
      }
      $dataMetaSchema(R, x) {
        const O = this.RULES.all;
        R = JSON.parse(JSON.stringify(R));
        for (const b of x) {
          const P = b.split("/").slice(1);
          let N = R;
          for (const M of P)
            N = N[M];
          for (const M in O) {
            const B = O[M];
            if (typeof B != "object")
              continue;
            const { $data: Q } = B.definition, Y = N[M];
            Q && Y && (N[M] = ke(Y));
          }
        }
        return R;
      }
      _removeAllSchemas(R, x) {
        for (const O in R) {
          const b = R[O];
          (!x || x.test(O)) && (typeof b == "string" ? delete R[O] : b && !b.meta && (this._cache.delete(b.schema), delete R[O]));
        }
      }
      _addSchema(R, x, O, b = this.opts.validateSchema, P = this.opts.addUsedSchema) {
        let N;
        const { schemaId: M } = this.opts;
        if (typeof R == "object")
          N = R[M];
        else {
          if (this.opts.jtd)
            throw new Error("schema must be object");
          if (typeof R != "boolean")
            throw new Error("schema must be object or boolean");
        }
        let B = this._cache.get(R);
        if (B !== void 0)
          return B;
        O = (0, c.normalizeId)(N || O);
        const Q = c.getSchemaRefs.call(this, R, O);
        return B = new s.SchemaEnv({ schema: R, schemaId: M, meta: x, baseId: O, localRefs: Q }), this._cache.set(B.schema, B), P && !O.startsWith("#") && (O && this._checkUnique(O), this.refs[O] = B), b && this.validateSchema(R, !0), B;
      }
      _checkUnique(R) {
        if (this.schemas[R] || this.refs[R])
          throw new Error(`schema with key or id "${R}" already exists`);
      }
      _compileSchemaEnv(R) {
        if (R.meta ? this._compileMetaSchema(R) : s.compileSchema.call(this, R), !R.validate)
          throw new Error("ajv implementation error");
        return R.validate;
      }
      _compileMetaSchema(R) {
        const x = this.opts;
        this.opts = this._metaOpts;
        try {
          s.compileSchema.call(this, R);
        } finally {
          this.opts = x;
        }
      }
    }
    $.ValidationError = n.default, $.MissingRefError = i.default, e.default = $;
    function f(L, R, x, O = "error") {
      for (const b in L) {
        const P = b;
        P in R && this.logger[O](`${x}: option ${b}. ${L[P]}`);
      }
    }
    function E(L) {
      return L = (0, c.normalizeId)(L), this.schemas[L] || this.refs[L];
    }
    function S() {
      const L = this.opts.schemas;
      if (L)
        if (Array.isArray(L))
          this.addSchema(L);
        else
          for (const R in L)
            this.addSchema(L[R], R);
    }
    function C() {
      for (const L in this.opts.formats) {
        const R = this.opts.formats[L];
        R && this.addFormat(L, R);
      }
    }
    function T(L) {
      if (Array.isArray(L)) {
        this.addVocabulary(L);
        return;
      }
      this.logger.warn("keywords option as map is deprecated, pass array");
      for (const R in L) {
        const x = L[R];
        x.keyword || (x.keyword = R), this.addKeyword(x);
      }
    }
    function D() {
      const L = { ...this.opts };
      for (const R of _)
        delete L[R];
      return L;
    }
    const j = { log() {
    }, warn() {
    }, error() {
    } };
    function q(L) {
      if (L === !1)
        return j;
      if (L === void 0)
        return console;
      if (L.log && L.warn && L.error)
        return L;
      throw new Error("logger must implement log, warn and error methods");
    }
    const H = /^[a-z_$][a-z0-9_$:-]*$/i;
    function K(L, R) {
      const { RULES: x } = this;
      if ((0, g.eachItem)(L, (O) => {
        if (x.keywords[O])
          throw new Error(`Keyword ${O} is already defined`);
        if (!H.test(O))
          throw new Error(`Keyword ${O} has invalid name`);
      }), !!R && R.$data && !("code" in R || "validate" in R))
        throw new Error('$data keyword must have "code" or "validate" function');
    }
    function ee(L, R, x) {
      var O;
      const b = R?.post;
      if (x && b)
        throw new Error('keyword with "post" flag cannot have "type"');
      const { RULES: P } = this;
      let N = b ? P.post : P.rules.find(({ type: B }) => B === x);
      if (N || (N = { type: x, rules: [] }, P.rules.push(N)), P.keywords[L] = !0, !R)
        return;
      const M = {
        keyword: L,
        definition: {
          ...R,
          type: (0, d.getJSONTypes)(R.type),
          schemaType: (0, d.getJSONTypes)(R.schemaType)
        }
      };
      R.before ? ge.call(this, N, M, R.before) : N.rules.push(M), P.all[L] = M, (O = R.implements) === null || O === void 0 || O.forEach((B) => this.addKeyword(B));
    }
    function ge(L, R, x) {
      const O = L.rules.findIndex((b) => b.keyword === x);
      O >= 0 ? L.rules.splice(O, 0, R) : (L.rules.push(R), this.logger.warn(`rule ${x} is not defined`));
    }
    function $e(L) {
      let { metaSchema: R } = L;
      R !== void 0 && (L.$data && this.opts.$data && (R = ke(R)), L.validateSchema = this.compile(R, !0));
    }
    const Z = {
      $ref: "https://raw.githubusercontent.com/ajv-validator/ajv/master/lib/refs/data.json#"
    };
    function ke(L) {
      return { anyOf: [L, Z] };
    }
  })(yt)), yt;
}
var yr = {}, vr = {}, _r = {}, Fn;
function Gs() {
  if (Fn) return _r;
  Fn = 1, Object.defineProperty(_r, "__esModule", { value: !0 });
  const e = {
    keyword: "id",
    code() {
      throw new Error('NOT SUPPORTED: keyword "id", use "$id" for schema ID');
    }
  };
  return _r.default = e, _r;
}
var Oe = {}, Mn;
function Ws() {
  if (Mn) return Oe;
  Mn = 1, Object.defineProperty(Oe, "__esModule", { value: !0 }), Oe.callRef = Oe.getValidate = void 0;
  const e = /* @__PURE__ */ ft(), r = /* @__PURE__ */ we(), t = /* @__PURE__ */ W(), n = /* @__PURE__ */ xe(), i = /* @__PURE__ */ Wt(), o = /* @__PURE__ */ J(), s = {
    keyword: "$ref",
    schemaType: "string",
    code(d) {
      const { gen: g, schema: v, it: p } = d, { baseId: y, schemaEnv: _, validateName: w, opts: u, self: h } = p, { root: l } = _;
      if ((v === "#" || v === "#/") && y === l.baseId)
        return $();
      const m = i.resolveRef.call(h, l, y, v);
      if (m === void 0)
        throw new e.default(p.opts.uriResolver, y, v);
      if (m instanceof i.SchemaEnv)
        return f(m);
      return E(m);
      function $() {
        if (_ === l)
          return c(d, w, _, _.$async);
        const S = g.scopeValue("root", { ref: l });
        return c(d, (0, t._)`${S}.validate`, l, l.$async);
      }
      function f(S) {
        const C = a(d, S);
        c(d, C, S, S.$async);
      }
      function E(S) {
        const C = g.scopeValue("schema", u.code.source === !0 ? { ref: S, code: (0, t.stringify)(S) } : { ref: S }), T = g.name("valid"), D = d.subschema({
          schema: S,
          dataTypes: [],
          schemaPath: t.nil,
          topSchemaRef: C,
          errSchemaPath: v
        }, T);
        d.mergeEvaluated(D), d.ok(T);
      }
    }
  };
  function a(d, g) {
    const { gen: v } = d;
    return g.validate ? v.scopeValue("validate", { ref: g.validate }) : (0, t._)`${v.scopeValue("wrapper", { ref: g })}.validate`;
  }
  Oe.getValidate = a;
  function c(d, g, v, p) {
    const { gen: y, it: _ } = d, { allErrors: w, schemaEnv: u, opts: h } = _, l = h.passContext ? n.default.this : t.nil;
    p ? m() : $();
    function m() {
      if (!u.$async)
        throw new Error("async schema referenced by sync schema");
      const S = y.let("valid");
      y.try(() => {
        y.code((0, t._)`await ${(0, r.callValidateCode)(d, g, l)}`), E(g), w || y.assign(S, !0);
      }, (C) => {
        y.if((0, t._)`!(${C} instanceof ${_.ValidationError})`, () => y.throw(C)), f(C), w || y.assign(S, !1);
      }), d.ok(S);
    }
    function $() {
      d.result((0, r.callValidateCode)(d, g, l), () => E(g), () => f(g));
    }
    function f(S) {
      const C = (0, t._)`${S}.errors`;
      y.assign(n.default.vErrors, (0, t._)`${n.default.vErrors} === null ? ${C} : ${n.default.vErrors}.concat(${C})`), y.assign(n.default.errors, (0, t._)`${n.default.vErrors}.length`);
    }
    function E(S) {
      var C;
      if (!_.opts.unevaluated)
        return;
      const T = (C = v?.validate) === null || C === void 0 ? void 0 : C.evaluated;
      if (_.props !== !0)
        if (T && !T.dynamicProps)
          T.props !== void 0 && (_.props = o.mergeEvaluated.props(y, T.props, _.props));
        else {
          const D = y.var("props", (0, t._)`${S}.evaluated.props`);
          _.props = o.mergeEvaluated.props(y, D, _.props, t.Name);
        }
      if (_.items !== !0)
        if (T && !T.dynamicItems)
          T.items !== void 0 && (_.items = o.mergeEvaluated.items(y, T.items, _.items));
        else {
          const D = y.var("items", (0, t._)`${S}.evaluated.items`);
          _.items = o.mergeEvaluated.items(y, D, _.items, t.Name);
        }
    }
  }
  return Oe.callRef = c, Oe.default = s, Oe;
}
var qn;
function Ys() {
  if (qn) return vr;
  qn = 1, Object.defineProperty(vr, "__esModule", { value: !0 });
  const e = /* @__PURE__ */ Gs(), r = /* @__PURE__ */ Ws(), t = [
    "$schema",
    "$id",
    "$defs",
    "$vocabulary",
    { keyword: "$comment" },
    "definitions",
    e.default,
    r.default
  ];
  return vr.default = t, vr;
}
var wr = {}, br = {}, Un;
function Js() {
  if (Un) return br;
  Un = 1, Object.defineProperty(br, "__esModule", { value: !0 });
  const e = /* @__PURE__ */ W(), r = e.operators, t = {
    maximum: { okStr: "<=", ok: r.LTE, fail: r.GT },
    minimum: { okStr: ">=", ok: r.GTE, fail: r.LT },
    exclusiveMaximum: { okStr: "<", ok: r.LT, fail: r.GTE },
    exclusiveMinimum: { okStr: ">", ok: r.GT, fail: r.LTE }
  }, n = {
    message: ({ keyword: o, schemaCode: s }) => (0, e.str)`must be ${t[o].okStr} ${s}`,
    params: ({ keyword: o, schemaCode: s }) => (0, e._)`{comparison: ${t[o].okStr}, limit: ${s}}`
  }, i = {
    keyword: Object.keys(t),
    type: "number",
    schemaType: "number",
    $data: !0,
    error: n,
    code(o) {
      const { keyword: s, data: a, schemaCode: c } = o;
      o.fail$data((0, e._)`${a} ${t[s].fail} ${c} || isNaN(${a})`);
    }
  };
  return br.default = i, br;
}
var Er = {}, Bn;
function Qs() {
  if (Bn) return Er;
  Bn = 1, Object.defineProperty(Er, "__esModule", { value: !0 });
  const e = /* @__PURE__ */ W(), t = {
    keyword: "multipleOf",
    type: "number",
    schemaType: "number",
    $data: !0,
    error: {
      message: ({ schemaCode: n }) => (0, e.str)`must be multiple of ${n}`,
      params: ({ schemaCode: n }) => (0, e._)`{multipleOf: ${n}}`
    },
    code(n) {
      const { gen: i, data: o, schemaCode: s, it: a } = n, c = a.opts.multipleOfPrecision, d = i.let("res"), g = c ? (0, e._)`Math.abs(Math.round(${d}) - ${d}) > 1e-${c}` : (0, e._)`${d} !== parseInt(${d})`;
      n.fail$data((0, e._)`(${s} === 0 || (${d} = ${o}/${s}, ${g}))`);
    }
  };
  return Er.default = t, Er;
}
var $r = {}, Sr = {}, Vn;
function Xs() {
  if (Vn) return Sr;
  Vn = 1, Object.defineProperty(Sr, "__esModule", { value: !0 });
  function e(r) {
    const t = r.length;
    let n = 0, i = 0, o;
    for (; i < t; )
      n++, o = r.charCodeAt(i++), o >= 55296 && o <= 56319 && i < t && (o = r.charCodeAt(i), (o & 64512) === 56320 && i++);
    return n;
  }
  return Sr.default = e, e.code = 'require("ajv/dist/runtime/ucs2length").default', Sr;
}
var Hn;
function Zs() {
  if (Hn) return $r;
  Hn = 1, Object.defineProperty($r, "__esModule", { value: !0 });
  const e = /* @__PURE__ */ W(), r = /* @__PURE__ */ J(), t = /* @__PURE__ */ Xs(), i = {
    keyword: ["maxLength", "minLength"],
    type: "string",
    schemaType: "number",
    $data: !0,
    error: {
      message({ keyword: o, schemaCode: s }) {
        const a = o === "maxLength" ? "more" : "fewer";
        return (0, e.str)`must NOT have ${a} than ${s} characters`;
      },
      params: ({ schemaCode: o }) => (0, e._)`{limit: ${o}}`
    },
    code(o) {
      const { keyword: s, data: a, schemaCode: c, it: d } = o, g = s === "maxLength" ? e.operators.GT : e.operators.LT, v = d.opts.unicode === !1 ? (0, e._)`${a}.length` : (0, e._)`${(0, r.useFunc)(o.gen, t.default)}(${a})`;
      o.fail$data((0, e._)`${v} ${g} ${c}`);
    }
  };
  return $r.default = i, $r;
}
var Pr = {}, Kn;
function ea() {
  if (Kn) return Pr;
  Kn = 1, Object.defineProperty(Pr, "__esModule", { value: !0 });
  const e = /* @__PURE__ */ we(), r = /* @__PURE__ */ J(), t = /* @__PURE__ */ W(), i = {
    keyword: "pattern",
    type: "string",
    schemaType: "string",
    $data: !0,
    error: {
      message: ({ schemaCode: o }) => (0, t.str)`must match pattern "${o}"`,
      params: ({ schemaCode: o }) => (0, t._)`{pattern: ${o}}`
    },
    code(o) {
      const { gen: s, data: a, $data: c, schema: d, schemaCode: g, it: v } = o, p = v.opts.unicodeRegExp ? "u" : "";
      if (c) {
        const { regExp: y } = v.opts.code, _ = y.code === "new RegExp" ? (0, t._)`new RegExp` : (0, r.useFunc)(s, y), w = s.let("valid");
        s.try(() => s.assign(w, (0, t._)`${_}(${g}, ${p}).test(${a})`), () => s.assign(w, !1)), o.fail$data((0, t._)`!${w}`);
      } else {
        const y = (0, e.usePattern)(o, d);
        o.fail$data((0, t._)`!${y}.test(${a})`);
      }
    }
  };
  return Pr.default = i, Pr;
}
var Ar = {}, zn;
function ra() {
  if (zn) return Ar;
  zn = 1, Object.defineProperty(Ar, "__esModule", { value: !0 });
  const e = /* @__PURE__ */ W(), t = {
    keyword: ["maxProperties", "minProperties"],
    type: "object",
    schemaType: "number",
    $data: !0,
    error: {
      message({ keyword: n, schemaCode: i }) {
        const o = n === "maxProperties" ? "more" : "fewer";
        return (0, e.str)`must NOT have ${o} than ${i} properties`;
      },
      params: ({ schemaCode: n }) => (0, e._)`{limit: ${n}}`
    },
    code(n) {
      const { keyword: i, data: o, schemaCode: s } = n, a = i === "maxProperties" ? e.operators.GT : e.operators.LT;
      n.fail$data((0, e._)`Object.keys(${o}).length ${a} ${s}`);
    }
  };
  return Ar.default = t, Ar;
}
var Rr = {}, Gn;
function ta() {
  if (Gn) return Rr;
  Gn = 1, Object.defineProperty(Rr, "__esModule", { value: !0 });
  const e = /* @__PURE__ */ we(), r = /* @__PURE__ */ W(), t = /* @__PURE__ */ J(), i = {
    keyword: "required",
    type: "object",
    schemaType: "array",
    $data: !0,
    error: {
      message: ({ params: { missingProperty: o } }) => (0, r.str)`must have required property '${o}'`,
      params: ({ params: { missingProperty: o } }) => (0, r._)`{missingProperty: ${o}}`
    },
    code(o) {
      const { gen: s, schema: a, schemaCode: c, data: d, $data: g, it: v } = o, { opts: p } = v;
      if (!g && a.length === 0)
        return;
      const y = a.length >= p.loopRequired;
      if (v.allErrors ? _() : w(), p.strictRequired) {
        const l = o.parentSchema.properties, { definedProperties: m } = o.it;
        for (const $ of a)
          if (l?.[$] === void 0 && !m.has($)) {
            const f = v.schemaEnv.baseId + v.errSchemaPath, E = `required property "${$}" is not defined at "${f}" (strictRequired)`;
            (0, t.checkStrictMode)(v, E, v.opts.strictRequired);
          }
      }
      function _() {
        if (y || g)
          o.block$data(r.nil, u);
        else
          for (const l of a)
            (0, e.checkReportMissingProp)(o, l);
      }
      function w() {
        const l = s.let("missing");
        if (y || g) {
          const m = s.let("valid", !0);
          o.block$data(m, () => h(l, m)), o.ok(m);
        } else
          s.if((0, e.checkMissingProp)(o, a, l)), (0, e.reportMissingProp)(o, l), s.else();
      }
      function u() {
        s.forOf("prop", c, (l) => {
          o.setParams({ missingProperty: l }), s.if((0, e.noPropertyInData)(s, d, l, p.ownProperties), () => o.error());
        });
      }
      function h(l, m) {
        o.setParams({ missingProperty: l }), s.forOf(l, c, () => {
          s.assign(m, (0, e.propertyInData)(s, d, l, p.ownProperties)), s.if((0, r.not)(m), () => {
            o.error(), s.break();
          });
        }, r.nil);
      }
    }
  };
  return Rr.default = i, Rr;
}
var kr = {}, Wn;
function na() {
  if (Wn) return kr;
  Wn = 1, Object.defineProperty(kr, "__esModule", { value: !0 });
  const e = /* @__PURE__ */ W(), t = {
    keyword: ["maxItems", "minItems"],
    type: "array",
    schemaType: "number",
    $data: !0,
    error: {
      message({ keyword: n, schemaCode: i }) {
        const o = n === "maxItems" ? "more" : "fewer";
        return (0, e.str)`must NOT have ${o} than ${i} items`;
      },
      params: ({ schemaCode: n }) => (0, e._)`{limit: ${n}}`
    },
    code(n) {
      const { keyword: i, data: o, schemaCode: s } = n, a = i === "maxItems" ? e.operators.GT : e.operators.LT;
      n.fail$data((0, e._)`${o}.length ${a} ${s}`);
    }
  };
  return kr.default = t, kr;
}
var Or = {}, Cr = {}, Yn;
function Yt() {
  if (Yn) return Cr;
  Yn = 1, Object.defineProperty(Cr, "__esModule", { value: !0 });
  const e = so();
  return e.code = 'require("ajv/dist/runtime/equal").default', Cr.default = e, Cr;
}
var Jn;
function ia() {
  if (Jn) return Or;
  Jn = 1, Object.defineProperty(Or, "__esModule", { value: !0 });
  const e = /* @__PURE__ */ Zr(), r = /* @__PURE__ */ W(), t = /* @__PURE__ */ J(), n = /* @__PURE__ */ Yt(), o = {
    keyword: "uniqueItems",
    type: "array",
    schemaType: "boolean",
    $data: !0,
    error: {
      message: ({ params: { i: s, j: a } }) => (0, r.str)`must NOT have duplicate items (items ## ${a} and ${s} are identical)`,
      params: ({ params: { i: s, j: a } }) => (0, r._)`{i: ${s}, j: ${a}}`
    },
    code(s) {
      const { gen: a, data: c, $data: d, schema: g, parentSchema: v, schemaCode: p, it: y } = s;
      if (!d && !g)
        return;
      const _ = a.let("valid"), w = v.items ? (0, e.getSchemaTypes)(v.items) : [];
      s.block$data(_, u, (0, r._)`${p} === false`), s.ok(_);
      function u() {
        const $ = a.let("i", (0, r._)`${c}.length`), f = a.let("j");
        s.setParams({ i: $, j: f }), a.assign(_, !0), a.if((0, r._)`${$} > 1`, () => (h() ? l : m)($, f));
      }
      function h() {
        return w.length > 0 && !w.some(($) => $ === "object" || $ === "array");
      }
      function l($, f) {
        const E = a.name("item"), S = (0, e.checkDataTypes)(w, E, y.opts.strictNumbers, e.DataType.Wrong), C = a.const("indices", (0, r._)`{}`);
        a.for((0, r._)`;${$}--;`, () => {
          a.let(E, (0, r._)`${c}[${$}]`), a.if(S, (0, r._)`continue`), w.length > 1 && a.if((0, r._)`typeof ${E} == "string"`, (0, r._)`${E} += "_"`), a.if((0, r._)`typeof ${C}[${E}] == "number"`, () => {
            a.assign(f, (0, r._)`${C}[${E}]`), s.error(), a.assign(_, !1).break();
          }).code((0, r._)`${C}[${E}] = ${$}`);
        });
      }
      function m($, f) {
        const E = (0, t.useFunc)(a, n.default), S = a.name("outer");
        a.label(S).for((0, r._)`;${$}--;`, () => a.for((0, r._)`${f} = ${$}; ${f}--;`, () => a.if((0, r._)`${E}(${c}[${$}], ${c}[${f}])`, () => {
          s.error(), a.assign(_, !1).break(S);
        })));
      }
    }
  };
  return Or.default = o, Or;
}
var Tr = {}, Qn;
function oa() {
  if (Qn) return Tr;
  Qn = 1, Object.defineProperty(Tr, "__esModule", { value: !0 });
  const e = /* @__PURE__ */ W(), r = /* @__PURE__ */ J(), t = /* @__PURE__ */ Yt(), i = {
    keyword: "const",
    $data: !0,
    error: {
      message: "must be equal to constant",
      params: ({ schemaCode: o }) => (0, e._)`{allowedValue: ${o}}`
    },
    code(o) {
      const { gen: s, data: a, $data: c, schemaCode: d, schema: g } = o;
      c || g && typeof g == "object" ? o.fail$data((0, e._)`!${(0, r.useFunc)(s, t.default)}(${a}, ${d})`) : o.fail((0, e._)`${g} !== ${a}`);
    }
  };
  return Tr.default = i, Tr;
}
var Nr = {}, Xn;
function sa() {
  if (Xn) return Nr;
  Xn = 1, Object.defineProperty(Nr, "__esModule", { value: !0 });
  const e = /* @__PURE__ */ W(), r = /* @__PURE__ */ J(), t = /* @__PURE__ */ Yt(), i = {
    keyword: "enum",
    schemaType: "array",
    $data: !0,
    error: {
      message: "must be equal to one of the allowed values",
      params: ({ schemaCode: o }) => (0, e._)`{allowedValues: ${o}}`
    },
    code(o) {
      const { gen: s, data: a, $data: c, schema: d, schemaCode: g, it: v } = o;
      if (!c && d.length === 0)
        throw new Error("enum must have non-empty array");
      const p = d.length >= v.opts.loopEnum;
      let y;
      const _ = () => y ?? (y = (0, r.useFunc)(s, t.default));
      let w;
      if (p || c)
        w = s.let("valid"), o.block$data(w, u);
      else {
        if (!Array.isArray(d))
          throw new Error("ajv implementation error");
        const l = s.const("vSchema", g);
        w = (0, e.or)(...d.map((m, $) => h(l, $)));
      }
      o.pass(w);
      function u() {
        s.assign(w, !1), s.forOf("v", g, (l) => s.if((0, e._)`${_()}(${a}, ${l})`, () => s.assign(w, !0).break()));
      }
      function h(l, m) {
        const $ = d[m];
        return typeof $ == "object" && $ !== null ? (0, e._)`${_()}(${a}, ${l}[${m}])` : (0, e._)`${a} === ${$}`;
      }
    }
  };
  return Nr.default = i, Nr;
}
var Zn;
function aa() {
  if (Zn) return wr;
  Zn = 1, Object.defineProperty(wr, "__esModule", { value: !0 });
  const e = /* @__PURE__ */ Js(), r = /* @__PURE__ */ Qs(), t = /* @__PURE__ */ Zs(), n = /* @__PURE__ */ ea(), i = /* @__PURE__ */ ra(), o = /* @__PURE__ */ ta(), s = /* @__PURE__ */ na(), a = /* @__PURE__ */ ia(), c = /* @__PURE__ */ oa(), d = /* @__PURE__ */ sa(), g = [
    // number
    e.default,
    r.default,
    // string
    t.default,
    n.default,
    // object
    i.default,
    o.default,
    // array
    s.default,
    a.default,
    // any
    { keyword: "type", schemaType: ["string", "array"] },
    { keyword: "nullable", schemaType: "boolean" },
    c.default,
    d.default
  ];
  return wr.default = g, wr;
}
var Ir = {}, He = {}, ei;
function lo() {
  if (ei) return He;
  ei = 1, Object.defineProperty(He, "__esModule", { value: !0 }), He.validateAdditionalItems = void 0;
  const e = /* @__PURE__ */ W(), r = /* @__PURE__ */ J(), n = {
    keyword: "additionalItems",
    type: "array",
    schemaType: ["boolean", "object"],
    before: "uniqueItems",
    error: {
      message: ({ params: { len: o } }) => (0, e.str)`must NOT have more than ${o} items`,
      params: ({ params: { len: o } }) => (0, e._)`{limit: ${o}}`
    },
    code(o) {
      const { parentSchema: s, it: a } = o, { items: c } = s;
      if (!Array.isArray(c)) {
        (0, r.checkStrictMode)(a, '"additionalItems" is ignored when "items" is not an array of schemas');
        return;
      }
      i(o, c);
    }
  };
  function i(o, s) {
    const { gen: a, schema: c, data: d, keyword: g, it: v } = o;
    v.items = !0;
    const p = a.const("len", (0, e._)`${d}.length`);
    if (c === !1)
      o.setParams({ len: s.length }), o.pass((0, e._)`${p} <= ${s.length}`);
    else if (typeof c == "object" && !(0, r.alwaysValidSchema)(v, c)) {
      const _ = a.var("valid", (0, e._)`${p} <= ${s.length}`);
      a.if((0, e.not)(_), () => y(_)), o.ok(_);
    }
    function y(_) {
      a.forRange("i", s.length, p, (w) => {
        o.subschema({ keyword: g, dataProp: w, dataPropType: r.Type.Num }, _), v.allErrors || a.if((0, e.not)(_), () => a.break());
      });
    }
  }
  return He.validateAdditionalItems = i, He.default = n, He;
}
var xr = {}, Ke = {}, ri;
function co() {
  if (ri) return Ke;
  ri = 1, Object.defineProperty(Ke, "__esModule", { value: !0 }), Ke.validateTuple = void 0;
  const e = /* @__PURE__ */ W(), r = /* @__PURE__ */ J(), t = /* @__PURE__ */ we(), n = {
    keyword: "items",
    type: "array",
    schemaType: ["object", "array", "boolean"],
    before: "uniqueItems",
    code(o) {
      const { schema: s, it: a } = o;
      if (Array.isArray(s))
        return i(o, "additionalItems", s);
      a.items = !0, !(0, r.alwaysValidSchema)(a, s) && o.ok((0, t.validateArray)(o));
    }
  };
  function i(o, s, a = o.schema) {
    const { gen: c, parentSchema: d, data: g, keyword: v, it: p } = o;
    w(d), p.opts.unevaluated && a.length && p.items !== !0 && (p.items = r.mergeEvaluated.items(c, a.length, p.items));
    const y = c.name("valid"), _ = c.const("len", (0, e._)`${g}.length`);
    a.forEach((u, h) => {
      (0, r.alwaysValidSchema)(p, u) || (c.if((0, e._)`${_} > ${h}`, () => o.subschema({
        keyword: v,
        schemaProp: h,
        dataProp: h
      }, y)), o.ok(y));
    });
    function w(u) {
      const { opts: h, errSchemaPath: l } = p, m = a.length, $ = m === u.minItems && (m === u.maxItems || u[s] === !1);
      if (h.strictTuples && !$) {
        const f = `"${v}" is ${m}-tuple, but minItems or maxItems/${s} are not specified or different at path "${l}"`;
        (0, r.checkStrictMode)(p, f, h.strictTuples);
      }
    }
  }
  return Ke.validateTuple = i, Ke.default = n, Ke;
}
var ti;
function la() {
  if (ti) return xr;
  ti = 1, Object.defineProperty(xr, "__esModule", { value: !0 });
  const e = /* @__PURE__ */ co(), r = {
    keyword: "prefixItems",
    type: "array",
    schemaType: ["array"],
    before: "uniqueItems",
    code: (t) => (0, e.validateTuple)(t, "items")
  };
  return xr.default = r, xr;
}
var Dr = {}, ni;
function ca() {
  if (ni) return Dr;
  ni = 1, Object.defineProperty(Dr, "__esModule", { value: !0 });
  const e = /* @__PURE__ */ W(), r = /* @__PURE__ */ J(), t = /* @__PURE__ */ we(), n = /* @__PURE__ */ lo(), o = {
    keyword: "items",
    type: "array",
    schemaType: ["object", "boolean"],
    before: "uniqueItems",
    error: {
      message: ({ params: { len: s } }) => (0, e.str)`must NOT have more than ${s} items`,
      params: ({ params: { len: s } }) => (0, e._)`{limit: ${s}}`
    },
    code(s) {
      const { schema: a, parentSchema: c, it: d } = s, { prefixItems: g } = c;
      d.items = !0, !(0, r.alwaysValidSchema)(d, a) && (g ? (0, n.validateAdditionalItems)(s, g) : s.ok((0, t.validateArray)(s)));
    }
  };
  return Dr.default = o, Dr;
}
var jr = {}, ii;
function ua() {
  if (ii) return jr;
  ii = 1, Object.defineProperty(jr, "__esModule", { value: !0 });
  const e = /* @__PURE__ */ W(), r = /* @__PURE__ */ J(), n = {
    keyword: "contains",
    type: "array",
    schemaType: ["object", "boolean"],
    before: "uniqueItems",
    trackErrors: !0,
    error: {
      message: ({ params: { min: i, max: o } }) => o === void 0 ? (0, e.str)`must contain at least ${i} valid item(s)` : (0, e.str)`must contain at least ${i} and no more than ${o} valid item(s)`,
      params: ({ params: { min: i, max: o } }) => o === void 0 ? (0, e._)`{minContains: ${i}}` : (0, e._)`{minContains: ${i}, maxContains: ${o}}`
    },
    code(i) {
      const { gen: o, schema: s, parentSchema: a, data: c, it: d } = i;
      let g, v;
      const { minContains: p, maxContains: y } = a;
      d.opts.next ? (g = p === void 0 ? 1 : p, v = y) : g = 1;
      const _ = o.const("len", (0, e._)`${c}.length`);
      if (i.setParams({ min: g, max: v }), v === void 0 && g === 0) {
        (0, r.checkStrictMode)(d, '"minContains" == 0 without "maxContains": "contains" keyword ignored');
        return;
      }
      if (v !== void 0 && g > v) {
        (0, r.checkStrictMode)(d, '"minContains" > "maxContains" is always invalid'), i.fail();
        return;
      }
      if ((0, r.alwaysValidSchema)(d, s)) {
        let m = (0, e._)`${_} >= ${g}`;
        v !== void 0 && (m = (0, e._)`${m} && ${_} <= ${v}`), i.pass(m);
        return;
      }
      d.items = !0;
      const w = o.name("valid");
      v === void 0 && g === 1 ? h(w, () => o.if(w, () => o.break())) : g === 0 ? (o.let(w, !0), v !== void 0 && o.if((0, e._)`${c}.length > 0`, u)) : (o.let(w, !1), u()), i.result(w, () => i.reset());
      function u() {
        const m = o.name("_valid"), $ = o.let("count", 0);
        h(m, () => o.if(m, () => l($)));
      }
      function h(m, $) {
        o.forRange("i", 0, _, (f) => {
          i.subschema({
            keyword: "contains",
            dataProp: f,
            dataPropType: r.Type.Num,
            compositeRule: !0
          }, m), $();
        });
      }
      function l(m) {
        o.code((0, e._)`${m}++`), v === void 0 ? o.if((0, e._)`${m} >= ${g}`, () => o.assign(w, !0).break()) : (o.if((0, e._)`${m} > ${v}`, () => o.assign(w, !1).break()), g === 1 ? o.assign(w, !0) : o.if((0, e._)`${m} >= ${g}`, () => o.assign(w, !0)));
      }
    }
  };
  return jr.default = n, jr;
}
var At = {}, oi;
function fa() {
  return oi || (oi = 1, (function(e) {
    Object.defineProperty(e, "__esModule", { value: !0 }), e.validateSchemaDeps = e.validatePropertyDeps = e.error = void 0;
    const r = /* @__PURE__ */ W(), t = /* @__PURE__ */ J(), n = /* @__PURE__ */ we();
    e.error = {
      message: ({ params: { property: c, depsCount: d, deps: g } }) => {
        const v = d === 1 ? "property" : "properties";
        return (0, r.str)`must have ${v} ${g} when property ${c} is present`;
      },
      params: ({ params: { property: c, depsCount: d, deps: g, missingProperty: v } }) => (0, r._)`{property: ${c},
    missingProperty: ${v},
    depsCount: ${d},
    deps: ${g}}`
      // TODO change to reference
    };
    const i = {
      keyword: "dependencies",
      type: "object",
      schemaType: "object",
      error: e.error,
      code(c) {
        const [d, g] = o(c);
        s(c, d), a(c, g);
      }
    };
    function o({ schema: c }) {
      const d = {}, g = {};
      for (const v in c) {
        if (v === "__proto__")
          continue;
        const p = Array.isArray(c[v]) ? d : g;
        p[v] = c[v];
      }
      return [d, g];
    }
    function s(c, d = c.schema) {
      const { gen: g, data: v, it: p } = c;
      if (Object.keys(d).length === 0)
        return;
      const y = g.let("missing");
      for (const _ in d) {
        const w = d[_];
        if (w.length === 0)
          continue;
        const u = (0, n.propertyInData)(g, v, _, p.opts.ownProperties);
        c.setParams({
          property: _,
          depsCount: w.length,
          deps: w.join(", ")
        }), p.allErrors ? g.if(u, () => {
          for (const h of w)
            (0, n.checkReportMissingProp)(c, h);
        }) : (g.if((0, r._)`${u} && (${(0, n.checkMissingProp)(c, w, y)})`), (0, n.reportMissingProp)(c, y), g.else());
      }
    }
    e.validatePropertyDeps = s;
    function a(c, d = c.schema) {
      const { gen: g, data: v, keyword: p, it: y } = c, _ = g.name("valid");
      for (const w in d)
        (0, t.alwaysValidSchema)(y, d[w]) || (g.if(
          (0, n.propertyInData)(g, v, w, y.opts.ownProperties),
          () => {
            const u = c.subschema({ keyword: p, schemaProp: w }, _);
            c.mergeValidEvaluated(u, _);
          },
          () => g.var(_, !0)
          // TODO var
        ), c.ok(_));
    }
    e.validateSchemaDeps = a, e.default = i;
  })(At)), At;
}
var Lr = {}, si;
function da() {
  if (si) return Lr;
  si = 1, Object.defineProperty(Lr, "__esModule", { value: !0 });
  const e = /* @__PURE__ */ W(), r = /* @__PURE__ */ J(), n = {
    keyword: "propertyNames",
    type: "object",
    schemaType: ["object", "boolean"],
    error: {
      message: "property name must be valid",
      params: ({ params: i }) => (0, e._)`{propertyName: ${i.propertyName}}`
    },
    code(i) {
      const { gen: o, schema: s, data: a, it: c } = i;
      if ((0, r.alwaysValidSchema)(c, s))
        return;
      const d = o.name("valid");
      o.forIn("key", a, (g) => {
        i.setParams({ propertyName: g }), i.subschema({
          keyword: "propertyNames",
          data: g,
          dataTypes: ["string"],
          propertyName: g,
          compositeRule: !0
        }, d), o.if((0, e.not)(d), () => {
          i.error(!0), c.allErrors || o.break();
        });
      }), i.ok(d);
    }
  };
  return Lr.default = n, Lr;
}
var Fr = {}, ai;
function uo() {
  if (ai) return Fr;
  ai = 1, Object.defineProperty(Fr, "__esModule", { value: !0 });
  const e = /* @__PURE__ */ we(), r = /* @__PURE__ */ W(), t = /* @__PURE__ */ xe(), n = /* @__PURE__ */ J(), o = {
    keyword: "additionalProperties",
    type: ["object"],
    schemaType: ["boolean", "object"],
    allowUndefined: !0,
    trackErrors: !0,
    error: {
      message: "must NOT have additional properties",
      params: ({ params: s }) => (0, r._)`{additionalProperty: ${s.additionalProperty}}`
    },
    code(s) {
      const { gen: a, schema: c, parentSchema: d, data: g, errsCount: v, it: p } = s;
      if (!v)
        throw new Error("ajv implementation error");
      const { allErrors: y, opts: _ } = p;
      if (p.props = !0, _.removeAdditional !== "all" && (0, n.alwaysValidSchema)(p, c))
        return;
      const w = (0, e.allSchemaProperties)(d.properties), u = (0, e.allSchemaProperties)(d.patternProperties);
      h(), s.ok((0, r._)`${v} === ${t.default.errors}`);
      function h() {
        a.forIn("key", g, (E) => {
          !w.length && !u.length ? $(E) : a.if(l(E), () => $(E));
        });
      }
      function l(E) {
        let S;
        if (w.length > 8) {
          const C = (0, n.schemaRefOrVal)(p, d.properties, "properties");
          S = (0, e.isOwnProperty)(a, C, E);
        } else w.length ? S = (0, r.or)(...w.map((C) => (0, r._)`${E} === ${C}`)) : S = r.nil;
        return u.length && (S = (0, r.or)(S, ...u.map((C) => (0, r._)`${(0, e.usePattern)(s, C)}.test(${E})`))), (0, r.not)(S);
      }
      function m(E) {
        a.code((0, r._)`delete ${g}[${E}]`);
      }
      function $(E) {
        if (_.removeAdditional === "all" || _.removeAdditional && c === !1) {
          m(E);
          return;
        }
        if (c === !1) {
          s.setParams({ additionalProperty: E }), s.error(), y || a.break();
          return;
        }
        if (typeof c == "object" && !(0, n.alwaysValidSchema)(p, c)) {
          const S = a.name("valid");
          _.removeAdditional === "failing" ? (f(E, S, !1), a.if((0, r.not)(S), () => {
            s.reset(), m(E);
          })) : (f(E, S), y || a.if((0, r.not)(S), () => a.break()));
        }
      }
      function f(E, S, C) {
        const T = {
          keyword: "additionalProperties",
          dataProp: E,
          dataPropType: n.Type.Str
        };
        C === !1 && Object.assign(T, {
          compositeRule: !0,
          createErrors: !1,
          allErrors: !1
        }), s.subschema(T, S);
      }
    }
  };
  return Fr.default = o, Fr;
}
var Mr = {}, li;
function ha() {
  if (li) return Mr;
  li = 1, Object.defineProperty(Mr, "__esModule", { value: !0 });
  const e = /* @__PURE__ */ ut(), r = /* @__PURE__ */ we(), t = /* @__PURE__ */ J(), n = /* @__PURE__ */ uo(), i = {
    keyword: "properties",
    type: "object",
    schemaType: "object",
    code(o) {
      const { gen: s, schema: a, parentSchema: c, data: d, it: g } = o;
      g.opts.removeAdditional === "all" && c.additionalProperties === void 0 && n.default.code(new e.KeywordCxt(g, n.default, "additionalProperties"));
      const v = (0, r.allSchemaProperties)(a);
      for (const u of v)
        g.definedProperties.add(u);
      g.opts.unevaluated && v.length && g.props !== !0 && (g.props = t.mergeEvaluated.props(s, (0, t.toHash)(v), g.props));
      const p = v.filter((u) => !(0, t.alwaysValidSchema)(g, a[u]));
      if (p.length === 0)
        return;
      const y = s.name("valid");
      for (const u of p)
        _(u) ? w(u) : (s.if((0, r.propertyInData)(s, d, u, g.opts.ownProperties)), w(u), g.allErrors || s.else().var(y, !0), s.endIf()), o.it.definedProperties.add(u), o.ok(y);
      function _(u) {
        return g.opts.useDefaults && !g.compositeRule && a[u].default !== void 0;
      }
      function w(u) {
        o.subschema({
          keyword: "properties",
          schemaProp: u,
          dataProp: u
        }, y);
      }
    }
  };
  return Mr.default = i, Mr;
}
var qr = {}, ci;
function pa() {
  if (ci) return qr;
  ci = 1, Object.defineProperty(qr, "__esModule", { value: !0 });
  const e = /* @__PURE__ */ we(), r = /* @__PURE__ */ W(), t = /* @__PURE__ */ J(), n = /* @__PURE__ */ J(), i = {
    keyword: "patternProperties",
    type: "object",
    schemaType: "object",
    code(o) {
      const { gen: s, schema: a, data: c, parentSchema: d, it: g } = o, { opts: v } = g, p = (0, e.allSchemaProperties)(a), y = p.filter(($) => (0, t.alwaysValidSchema)(g, a[$]));
      if (p.length === 0 || y.length === p.length && (!g.opts.unevaluated || g.props === !0))
        return;
      const _ = v.strictSchema && !v.allowMatchingProperties && d.properties, w = s.name("valid");
      g.props !== !0 && !(g.props instanceof r.Name) && (g.props = (0, n.evaluatedPropsToName)(s, g.props));
      const { props: u } = g;
      h();
      function h() {
        for (const $ of p)
          _ && l($), g.allErrors ? m($) : (s.var(w, !0), m($), s.if(w));
      }
      function l($) {
        for (const f in _)
          new RegExp($).test(f) && (0, t.checkStrictMode)(g, `property ${f} matches pattern ${$} (use allowMatchingProperties)`);
      }
      function m($) {
        s.forIn("key", c, (f) => {
          s.if((0, r._)`${(0, e.usePattern)(o, $)}.test(${f})`, () => {
            const E = y.includes($);
            E || o.subschema({
              keyword: "patternProperties",
              schemaProp: $,
              dataProp: f,
              dataPropType: n.Type.Str
            }, w), g.opts.unevaluated && u !== !0 ? s.assign((0, r._)`${u}[${f}]`, !0) : !E && !g.allErrors && s.if((0, r.not)(w), () => s.break());
          });
        });
      }
    }
  };
  return qr.default = i, qr;
}
var Ur = {}, ui;
function ma() {
  if (ui) return Ur;
  ui = 1, Object.defineProperty(Ur, "__esModule", { value: !0 });
  const e = /* @__PURE__ */ J(), r = {
    keyword: "not",
    schemaType: ["object", "boolean"],
    trackErrors: !0,
    code(t) {
      const { gen: n, schema: i, it: o } = t;
      if ((0, e.alwaysValidSchema)(o, i)) {
        t.fail();
        return;
      }
      const s = n.name("valid");
      t.subschema({
        keyword: "not",
        compositeRule: !0,
        createErrors: !1,
        allErrors: !1
      }, s), t.failResult(s, () => t.reset(), () => t.error());
    },
    error: { message: "must NOT be valid" }
  };
  return Ur.default = r, Ur;
}
var Br = {}, fi;
function ga() {
  if (fi) return Br;
  fi = 1, Object.defineProperty(Br, "__esModule", { value: !0 });
  const r = {
    keyword: "anyOf",
    schemaType: "array",
    trackErrors: !0,
    code: (/* @__PURE__ */ we()).validateUnion,
    error: { message: "must match a schema in anyOf" }
  };
  return Br.default = r, Br;
}
var Vr = {}, di;
function ya() {
  if (di) return Vr;
  di = 1, Object.defineProperty(Vr, "__esModule", { value: !0 });
  const e = /* @__PURE__ */ W(), r = /* @__PURE__ */ J(), n = {
    keyword: "oneOf",
    schemaType: "array",
    trackErrors: !0,
    error: {
      message: "must match exactly one schema in oneOf",
      params: ({ params: i }) => (0, e._)`{passingSchemas: ${i.passing}}`
    },
    code(i) {
      const { gen: o, schema: s, parentSchema: a, it: c } = i;
      if (!Array.isArray(s))
        throw new Error("ajv implementation error");
      if (c.opts.discriminator && a.discriminator)
        return;
      const d = s, g = o.let("valid", !1), v = o.let("passing", null), p = o.name("_valid");
      i.setParams({ passing: v }), o.block(y), i.result(g, () => i.reset(), () => i.error(!0));
      function y() {
        d.forEach((_, w) => {
          let u;
          (0, r.alwaysValidSchema)(c, _) ? o.var(p, !0) : u = i.subschema({
            keyword: "oneOf",
            schemaProp: w,
            compositeRule: !0
          }, p), w > 0 && o.if((0, e._)`${p} && ${g}`).assign(g, !1).assign(v, (0, e._)`[${v}, ${w}]`).else(), o.if(p, () => {
            o.assign(g, !0), o.assign(v, w), u && i.mergeEvaluated(u, e.Name);
          });
        });
      }
    }
  };
  return Vr.default = n, Vr;
}
var Hr = {}, hi;
function va() {
  if (hi) return Hr;
  hi = 1, Object.defineProperty(Hr, "__esModule", { value: !0 });
  const e = /* @__PURE__ */ J(), r = {
    keyword: "allOf",
    schemaType: "array",
    code(t) {
      const { gen: n, schema: i, it: o } = t;
      if (!Array.isArray(i))
        throw new Error("ajv implementation error");
      const s = n.name("valid");
      i.forEach((a, c) => {
        if ((0, e.alwaysValidSchema)(o, a))
          return;
        const d = t.subschema({ keyword: "allOf", schemaProp: c }, s);
        t.ok(s), t.mergeEvaluated(d);
      });
    }
  };
  return Hr.default = r, Hr;
}
var Kr = {}, pi;
function _a() {
  if (pi) return Kr;
  pi = 1, Object.defineProperty(Kr, "__esModule", { value: !0 });
  const e = /* @__PURE__ */ W(), r = /* @__PURE__ */ J(), n = {
    keyword: "if",
    schemaType: ["object", "boolean"],
    trackErrors: !0,
    error: {
      message: ({ params: o }) => (0, e.str)`must match "${o.ifClause}" schema`,
      params: ({ params: o }) => (0, e._)`{failingKeyword: ${o.ifClause}}`
    },
    code(o) {
      const { gen: s, parentSchema: a, it: c } = o;
      a.then === void 0 && a.else === void 0 && (0, r.checkStrictMode)(c, '"if" without "then" and "else" is ignored');
      const d = i(c, "then"), g = i(c, "else");
      if (!d && !g)
        return;
      const v = s.let("valid", !0), p = s.name("_valid");
      if (y(), o.reset(), d && g) {
        const w = s.let("ifClause");
        o.setParams({ ifClause: w }), s.if(p, _("then", w), _("else", w));
      } else d ? s.if(p, _("then")) : s.if((0, e.not)(p), _("else"));
      o.pass(v, () => o.error(!0));
      function y() {
        const w = o.subschema({
          keyword: "if",
          compositeRule: !0,
          createErrors: !1,
          allErrors: !1
        }, p);
        o.mergeEvaluated(w);
      }
      function _(w, u) {
        return () => {
          const h = o.subschema({ keyword: w }, p);
          s.assign(v, p), o.mergeValidEvaluated(h, v), u ? s.assign(u, (0, e._)`${w}`) : o.setParams({ ifClause: w });
        };
      }
    }
  };
  function i(o, s) {
    const a = o.schema[s];
    return a !== void 0 && !(0, r.alwaysValidSchema)(o, a);
  }
  return Kr.default = n, Kr;
}
var zr = {}, mi;
function wa() {
  if (mi) return zr;
  mi = 1, Object.defineProperty(zr, "__esModule", { value: !0 });
  const e = /* @__PURE__ */ J(), r = {
    keyword: ["then", "else"],
    schemaType: ["object", "boolean"],
    code({ keyword: t, parentSchema: n, it: i }) {
      n.if === void 0 && (0, e.checkStrictMode)(i, `"${t}" without "if" is ignored`);
    }
  };
  return zr.default = r, zr;
}
var gi;
function ba() {
  if (gi) return Ir;
  gi = 1, Object.defineProperty(Ir, "__esModule", { value: !0 });
  const e = /* @__PURE__ */ lo(), r = /* @__PURE__ */ la(), t = /* @__PURE__ */ co(), n = /* @__PURE__ */ ca(), i = /* @__PURE__ */ ua(), o = /* @__PURE__ */ fa(), s = /* @__PURE__ */ da(), a = /* @__PURE__ */ uo(), c = /* @__PURE__ */ ha(), d = /* @__PURE__ */ pa(), g = /* @__PURE__ */ ma(), v = /* @__PURE__ */ ga(), p = /* @__PURE__ */ ya(), y = /* @__PURE__ */ va(), _ = /* @__PURE__ */ _a(), w = /* @__PURE__ */ wa();
  function u(h = !1) {
    const l = [
      // any
      g.default,
      v.default,
      p.default,
      y.default,
      _.default,
      w.default,
      // object
      s.default,
      a.default,
      o.default,
      c.default,
      d.default
    ];
    return h ? l.push(r.default, n.default) : l.push(e.default, t.default), l.push(i.default), l;
  }
  return Ir.default = u, Ir;
}
var Gr = {}, Wr = {}, yi;
function Ea() {
  if (yi) return Wr;
  yi = 1, Object.defineProperty(Wr, "__esModule", { value: !0 });
  const e = /* @__PURE__ */ W(), t = {
    keyword: "format",
    type: ["number", "string"],
    schemaType: "string",
    $data: !0,
    error: {
      message: ({ schemaCode: n }) => (0, e.str)`must match format "${n}"`,
      params: ({ schemaCode: n }) => (0, e._)`{format: ${n}}`
    },
    code(n, i) {
      const { gen: o, data: s, $data: a, schema: c, schemaCode: d, it: g } = n, { opts: v, errSchemaPath: p, schemaEnv: y, self: _ } = g;
      if (!v.validateFormats)
        return;
      a ? w() : u();
      function w() {
        const h = o.scopeValue("formats", {
          ref: _.formats,
          code: v.code.formats
        }), l = o.const("fDef", (0, e._)`${h}[${d}]`), m = o.let("fType"), $ = o.let("format");
        o.if((0, e._)`typeof ${l} == "object" && !(${l} instanceof RegExp)`, () => o.assign(m, (0, e._)`${l}.type || "string"`).assign($, (0, e._)`${l}.validate`), () => o.assign(m, (0, e._)`"string"`).assign($, l)), n.fail$data((0, e.or)(f(), E()));
        function f() {
          return v.strictSchema === !1 ? e.nil : (0, e._)`${d} && !${$}`;
        }
        function E() {
          const S = y.$async ? (0, e._)`(${l}.async ? await ${$}(${s}) : ${$}(${s}))` : (0, e._)`${$}(${s})`, C = (0, e._)`(typeof ${$} == "function" ? ${S} : ${$}.test(${s}))`;
          return (0, e._)`${$} && ${$} !== true && ${m} === ${i} && !${C}`;
        }
      }
      function u() {
        const h = _.formats[c];
        if (!h) {
          f();
          return;
        }
        if (h === !0)
          return;
        const [l, m, $] = E(h);
        l === i && n.pass(S());
        function f() {
          if (v.strictSchema === !1) {
            _.logger.warn(C());
            return;
          }
          throw new Error(C());
          function C() {
            return `unknown format "${c}" ignored in schema at path "${p}"`;
          }
        }
        function E(C) {
          const T = C instanceof RegExp ? (0, e.regexpCode)(C) : v.code.formats ? (0, e._)`${v.code.formats}${(0, e.getProperty)(c)}` : void 0, D = o.scopeValue("formats", { key: c, ref: C, code: T });
          return typeof C == "object" && !(C instanceof RegExp) ? [C.type || "string", C.validate, (0, e._)`${D}.validate`] : ["string", C, D];
        }
        function S() {
          if (typeof h == "object" && !(h instanceof RegExp) && h.async) {
            if (!y.$async)
              throw new Error("async format in sync schema");
            return (0, e._)`await ${$}(${s})`;
          }
          return typeof m == "function" ? (0, e._)`${$}(${s})` : (0, e._)`${$}.test(${s})`;
        }
      }
    }
  };
  return Wr.default = t, Wr;
}
var vi;
function $a() {
  if (vi) return Gr;
  vi = 1, Object.defineProperty(Gr, "__esModule", { value: !0 });
  const r = [(/* @__PURE__ */ Ea()).default];
  return Gr.default = r, Gr;
}
var Le = {}, _i;
function Sa() {
  return _i || (_i = 1, Object.defineProperty(Le, "__esModule", { value: !0 }), Le.contentVocabulary = Le.metadataVocabulary = void 0, Le.metadataVocabulary = [
    "title",
    "description",
    "default",
    "deprecated",
    "readOnly",
    "writeOnly",
    "examples"
  ], Le.contentVocabulary = [
    "contentMediaType",
    "contentEncoding",
    "contentSchema"
  ]), Le;
}
var wi;
function Pa() {
  if (wi) return yr;
  wi = 1, Object.defineProperty(yr, "__esModule", { value: !0 });
  const e = /* @__PURE__ */ Ys(), r = /* @__PURE__ */ aa(), t = /* @__PURE__ */ ba(), n = /* @__PURE__ */ $a(), i = /* @__PURE__ */ Sa(), o = [
    e.default,
    r.default,
    (0, t.default)(),
    n.default,
    i.metadataVocabulary,
    i.contentVocabulary
  ];
  return yr.default = o, yr;
}
var Yr = {}, ir = {}, bi;
function Aa() {
  if (bi) return ir;
  bi = 1, Object.defineProperty(ir, "__esModule", { value: !0 }), ir.DiscrError = void 0;
  var e;
  return (function(r) {
    r.Tag = "tag", r.Mapping = "mapping";
  })(e || (ir.DiscrError = e = {})), ir;
}
var Ei;
function Ra() {
  if (Ei) return Yr;
  Ei = 1, Object.defineProperty(Yr, "__esModule", { value: !0 });
  const e = /* @__PURE__ */ W(), r = /* @__PURE__ */ Aa(), t = /* @__PURE__ */ Wt(), n = /* @__PURE__ */ ft(), i = /* @__PURE__ */ J(), s = {
    keyword: "discriminator",
    type: "object",
    schemaType: "object",
    error: {
      message: ({ params: { discrError: a, tagName: c } }) => a === r.DiscrError.Tag ? `tag "${c}" must be string` : `value of tag "${c}" must be in oneOf`,
      params: ({ params: { discrError: a, tag: c, tagName: d } }) => (0, e._)`{error: ${a}, tag: ${d}, tagValue: ${c}}`
    },
    code(a) {
      const { gen: c, data: d, schema: g, parentSchema: v, it: p } = a, { oneOf: y } = v;
      if (!p.opts.discriminator)
        throw new Error("discriminator: requires discriminator option");
      const _ = g.propertyName;
      if (typeof _ != "string")
        throw new Error("discriminator: requires propertyName");
      if (g.mapping)
        throw new Error("discriminator: mapping is not supported");
      if (!y)
        throw new Error("discriminator: requires oneOf keyword");
      const w = c.let("valid", !1), u = c.const("tag", (0, e._)`${d}${(0, e.getProperty)(_)}`);
      c.if((0, e._)`typeof ${u} == "string"`, () => h(), () => a.error(!1, { discrError: r.DiscrError.Tag, tag: u, tagName: _ })), a.ok(w);
      function h() {
        const $ = m();
        c.if(!1);
        for (const f in $)
          c.elseIf((0, e._)`${u} === ${f}`), c.assign(w, l($[f]));
        c.else(), a.error(!1, { discrError: r.DiscrError.Mapping, tag: u, tagName: _ }), c.endIf();
      }
      function l($) {
        const f = c.name("valid"), E = a.subschema({ keyword: "oneOf", schemaProp: $ }, f);
        return a.mergeEvaluated(E, e.Name), f;
      }
      function m() {
        var $;
        const f = {}, E = C(v);
        let S = !0;
        for (let j = 0; j < y.length; j++) {
          let q = y[j];
          if (q?.$ref && !(0, i.schemaHasRulesButRef)(q, p.self.RULES)) {
            const K = q.$ref;
            if (q = t.resolveRef.call(p.self, p.schemaEnv.root, p.baseId, K), q instanceof t.SchemaEnv && (q = q.schema), q === void 0)
              throw new n.default(p.opts.uriResolver, p.baseId, K);
          }
          const H = ($ = q?.properties) === null || $ === void 0 ? void 0 : $[_];
          if (typeof H != "object")
            throw new Error(`discriminator: oneOf subschemas (or referenced schemas) must have "properties/${_}"`);
          S = S && (E || C(q)), T(H, j);
        }
        if (!S)
          throw new Error(`discriminator: "${_}" must be required`);
        return f;
        function C({ required: j }) {
          return Array.isArray(j) && j.includes(_);
        }
        function T(j, q) {
          if (j.const)
            D(j.const, q);
          else if (j.enum)
            for (const H of j.enum)
              D(H, q);
          else
            throw new Error(`discriminator: "properties/${_}" must have "const" or "enum"`);
        }
        function D(j, q) {
          if (typeof j != "string" || j in f)
            throw new Error(`discriminator: "${_}" values must be unique strings`);
          f[j] = q;
        }
      }
    }
  };
  return Yr.default = s, Yr;
}
const ka = "http://json-schema.org/draft-07/schema#", Oa = "http://json-schema.org/draft-07/schema#", Ca = "Core schema meta-schema", Ta = { schemaArray: { type: "array", minItems: 1, items: { $ref: "#" } }, nonNegativeInteger: { type: "integer", minimum: 0 }, nonNegativeIntegerDefault0: { allOf: [{ $ref: "#/definitions/nonNegativeInteger" }, { default: 0 }] }, simpleTypes: { enum: ["array", "boolean", "integer", "null", "number", "object", "string"] }, stringArray: { type: "array", items: { type: "string" }, uniqueItems: !0, default: [] } }, Na = ["object", "boolean"], Ia = { $id: { type: "string", format: "uri-reference" }, $schema: { type: "string", format: "uri" }, $ref: { type: "string", format: "uri-reference" }, $comment: { type: "string" }, title: { type: "string" }, description: { type: "string" }, default: !0, readOnly: { type: "boolean", default: !1 }, examples: { type: "array", items: !0 }, multipleOf: { type: "number", exclusiveMinimum: 0 }, maximum: { type: "number" }, exclusiveMaximum: { type: "number" }, minimum: { type: "number" }, exclusiveMinimum: { type: "number" }, maxLength: { $ref: "#/definitions/nonNegativeInteger" }, minLength: { $ref: "#/definitions/nonNegativeIntegerDefault0" }, pattern: { type: "string", format: "regex" }, additionalItems: { $ref: "#" }, items: { anyOf: [{ $ref: "#" }, { $ref: "#/definitions/schemaArray" }], default: !0 }, maxItems: { $ref: "#/definitions/nonNegativeInteger" }, minItems: { $ref: "#/definitions/nonNegativeIntegerDefault0" }, uniqueItems: { type: "boolean", default: !1 }, contains: { $ref: "#" }, maxProperties: { $ref: "#/definitions/nonNegativeInteger" }, minProperties: { $ref: "#/definitions/nonNegativeIntegerDefault0" }, required: { $ref: "#/definitions/stringArray" }, additionalProperties: { $ref: "#" }, definitions: { type: "object", additionalProperties: { $ref: "#" }, default: {} }, properties: { type: "object", additionalProperties: { $ref: "#" }, default: {} }, patternProperties: { type: "object", additionalProperties: { $ref: "#" }, propertyNames: { format: "regex" }, default: {} }, dependencies: { type: "object", additionalProperties: { anyOf: [{ $ref: "#" }, { $ref: "#/definitions/stringArray" }] } }, propertyNames: { $ref: "#" }, const: !0, enum: { type: "array", items: !0, minItems: 1, uniqueItems: !0 }, type: { anyOf: [{ $ref: "#/definitions/simpleTypes" }, { type: "array", items: { $ref: "#/definitions/simpleTypes" }, minItems: 1, uniqueItems: !0 }] }, format: { type: "string" }, contentMediaType: { type: "string" }, contentEncoding: { type: "string" }, if: { $ref: "#" }, then: { $ref: "#" }, else: { $ref: "#" }, allOf: { $ref: "#/definitions/schemaArray" }, anyOf: { $ref: "#/definitions/schemaArray" }, oneOf: { $ref: "#/definitions/schemaArray" }, not: { $ref: "#" } }, xa = {
  $schema: ka,
  $id: Oa,
  title: Ca,
  definitions: Ta,
  type: Na,
  properties: Ia,
  default: !0
};
var $i;
function Da() {
  return $i || ($i = 1, (function(e, r) {
    Object.defineProperty(r, "__esModule", { value: !0 }), r.MissingRefError = r.ValidationError = r.CodeGen = r.Name = r.nil = r.stringify = r.str = r._ = r.KeywordCxt = r.Ajv = void 0;
    const t = /* @__PURE__ */ zs(), n = /* @__PURE__ */ Pa(), i = /* @__PURE__ */ Ra(), o = xa, s = ["/properties"], a = "http://json-schema.org/draft-07/schema";
    class c extends t.default {
      _addVocabularies() {
        super._addVocabularies(), n.default.forEach((_) => this.addVocabulary(_)), this.opts.discriminator && this.addKeyword(i.default);
      }
      _addDefaultMetaSchema() {
        if (super._addDefaultMetaSchema(), !this.opts.meta)
          return;
        const _ = this.opts.$data ? this.$dataMetaSchema(o, s) : o;
        this.addMetaSchema(_, a, !1), this.refs["http://json-schema.org/schema"] = a;
      }
      defaultMeta() {
        return this.opts.defaultMeta = super.defaultMeta() || (this.getSchema(a) ? a : void 0);
      }
    }
    r.Ajv = c, e.exports = r = c, e.exports.Ajv = c, Object.defineProperty(r, "__esModule", { value: !0 }), r.default = c;
    var d = /* @__PURE__ */ ut();
    Object.defineProperty(r, "KeywordCxt", { enumerable: !0, get: function() {
      return d.KeywordCxt;
    } });
    var g = /* @__PURE__ */ W();
    Object.defineProperty(r, "_", { enumerable: !0, get: function() {
      return g._;
    } }), Object.defineProperty(r, "str", { enumerable: !0, get: function() {
      return g.str;
    } }), Object.defineProperty(r, "stringify", { enumerable: !0, get: function() {
      return g.stringify;
    } }), Object.defineProperty(r, "nil", { enumerable: !0, get: function() {
      return g.nil;
    } }), Object.defineProperty(r, "Name", { enumerable: !0, get: function() {
      return g.Name;
    } }), Object.defineProperty(r, "CodeGen", { enumerable: !0, get: function() {
      return g.CodeGen;
    } });
    var v = /* @__PURE__ */ Gt();
    Object.defineProperty(r, "ValidationError", { enumerable: !0, get: function() {
      return v.default;
    } });
    var p = /* @__PURE__ */ ft();
    Object.defineProperty(r, "MissingRefError", { enumerable: !0, get: function() {
      return p.default;
    } });
  })(dr, dr.exports)), dr.exports;
}
var ja = /* @__PURE__ */ Da();
const Jt = /* @__PURE__ */ zt(ja);
function fo(e) {
  return typeof e > "u" || e === null;
}
function La(e) {
  return typeof e == "object" && e !== null;
}
function Fa(e) {
  return Array.isArray(e) ? e : fo(e) ? [] : [e];
}
function Ma(e, r) {
  var t, n, i, o;
  if (r)
    for (o = Object.keys(r), t = 0, n = o.length; t < n; t += 1)
      i = o[t], e[i] = r[i];
  return e;
}
function qa(e, r) {
  var t = "", n;
  for (n = 0; n < r; n += 1)
    t += e;
  return t;
}
function Ua(e) {
  return e === 0 && Number.NEGATIVE_INFINITY === 1 / e;
}
var Ba = fo, Va = La, Ha = Fa, Ka = qa, za = Ua, Ga = Ma, ne = {
  isNothing: Ba,
  isObject: Va,
  toArray: Ha,
  repeat: Ka,
  isNegativeZero: za,
  extend: Ga
};
function ho(e, r) {
  var t = "", n = e.reason || "(unknown reason)";
  return e.mark ? (e.mark.name && (t += 'in "' + e.mark.name + '" '), t += "(" + (e.mark.line + 1) + ":" + (e.mark.column + 1) + ")", !r && e.mark.snippet && (t += `

` + e.mark.snippet), n + " " + t) : n;
}
function lr(e, r) {
  Error.call(this), this.name = "YAMLException", this.reason = e, this.mark = r, this.message = ho(this, !1), Error.captureStackTrace ? Error.captureStackTrace(this, this.constructor) : this.stack = new Error().stack || "";
}
lr.prototype = Object.create(Error.prototype);
lr.prototype.constructor = lr;
lr.prototype.toString = function(r) {
  return this.name + ": " + ho(this, r);
};
var ue = lr;
function Rt(e, r, t, n, i) {
  var o = "", s = "", a = Math.floor(i / 2) - 1;
  return n - r > a && (o = " ... ", r = n - a + o.length), t - n > a && (s = " ...", t = n + a - s.length), {
    str: o + e.slice(r, t).replace(/\t/g, "→") + s,
    pos: n - r + o.length
    // relative position
  };
}
function kt(e, r) {
  return ne.repeat(" ", r - e.length) + e;
}
function Wa(e, r) {
  if (r = Object.create(r || null), !e.buffer) return null;
  r.maxLength || (r.maxLength = 79), typeof r.indent != "number" && (r.indent = 1), typeof r.linesBefore != "number" && (r.linesBefore = 3), typeof r.linesAfter != "number" && (r.linesAfter = 2);
  for (var t = /\r?\n|\r|\0/g, n = [0], i = [], o, s = -1; o = t.exec(e.buffer); )
    i.push(o.index), n.push(o.index + o[0].length), e.position <= o.index && s < 0 && (s = n.length - 2);
  s < 0 && (s = n.length - 1);
  var a = "", c, d, g = Math.min(e.line + r.linesAfter, i.length).toString().length, v = r.maxLength - (r.indent + g + 3);
  for (c = 1; c <= r.linesBefore && !(s - c < 0); c++)
    d = Rt(
      e.buffer,
      n[s - c],
      i[s - c],
      e.position - (n[s] - n[s - c]),
      v
    ), a = ne.repeat(" ", r.indent) + kt((e.line - c + 1).toString(), g) + " | " + d.str + `
` + a;
  for (d = Rt(e.buffer, n[s], i[s], e.position, v), a += ne.repeat(" ", r.indent) + kt((e.line + 1).toString(), g) + " | " + d.str + `
`, a += ne.repeat("-", r.indent + g + 3 + d.pos) + `^
`, c = 1; c <= r.linesAfter && !(s + c >= i.length); c++)
    d = Rt(
      e.buffer,
      n[s + c],
      i[s + c],
      e.position - (n[s] - n[s + c]),
      v
    ), a += ne.repeat(" ", r.indent) + kt((e.line + c + 1).toString(), g) + " | " + d.str + `
`;
  return a.replace(/\n$/, "");
}
var Ya = Wa, Ja = [
  "kind",
  "multi",
  "resolve",
  "construct",
  "instanceOf",
  "predicate",
  "represent",
  "representName",
  "defaultStyle",
  "styleAliases"
], Qa = [
  "scalar",
  "sequence",
  "mapping"
];
function Xa(e) {
  var r = {};
  return e !== null && Object.keys(e).forEach(function(t) {
    e[t].forEach(function(n) {
      r[String(n)] = t;
    });
  }), r;
}
function Za(e, r) {
  if (r = r || {}, Object.keys(r).forEach(function(t) {
    if (Ja.indexOf(t) === -1)
      throw new ue('Unknown option "' + t + '" is met in definition of "' + e + '" YAML type.');
  }), this.options = r, this.tag = e, this.kind = r.kind || null, this.resolve = r.resolve || function() {
    return !0;
  }, this.construct = r.construct || function(t) {
    return t;
  }, this.instanceOf = r.instanceOf || null, this.predicate = r.predicate || null, this.represent = r.represent || null, this.representName = r.representName || null, this.defaultStyle = r.defaultStyle || null, this.multi = r.multi || !1, this.styleAliases = Xa(r.styleAliases || null), Qa.indexOf(this.kind) === -1)
    throw new ue('Unknown kind "' + this.kind + '" is specified for "' + e + '" YAML type.');
}
var ae = Za;
function Si(e, r) {
  var t = [];
  return e[r].forEach(function(n) {
    var i = t.length;
    t.forEach(function(o, s) {
      o.tag === n.tag && o.kind === n.kind && o.multi === n.multi && (i = s);
    }), t[i] = n;
  }), t;
}
function el() {
  var e = {
    scalar: {},
    sequence: {},
    mapping: {},
    fallback: {},
    multi: {
      scalar: [],
      sequence: [],
      mapping: [],
      fallback: []
    }
  }, r, t;
  function n(i) {
    i.multi ? (e.multi[i.kind].push(i), e.multi.fallback.push(i)) : e[i.kind][i.tag] = e.fallback[i.tag] = i;
  }
  for (r = 0, t = arguments.length; r < t; r += 1)
    arguments[r].forEach(n);
  return e;
}
function Ft(e) {
  return this.extend(e);
}
Ft.prototype.extend = function(r) {
  var t = [], n = [];
  if (r instanceof ae)
    n.push(r);
  else if (Array.isArray(r))
    n = n.concat(r);
  else if (r && (Array.isArray(r.implicit) || Array.isArray(r.explicit)))
    r.implicit && (t = t.concat(r.implicit)), r.explicit && (n = n.concat(r.explicit));
  else
    throw new ue("Schema.extend argument should be a Type, [ Type ], or a schema definition ({ implicit: [...], explicit: [...] })");
  t.forEach(function(o) {
    if (!(o instanceof ae))
      throw new ue("Specified list of YAML types (or a single Type object) contains a non-Type object.");
    if (o.loadKind && o.loadKind !== "scalar")
      throw new ue("There is a non-scalar type in the implicit list of a schema. Implicit resolving of such types is not supported.");
    if (o.multi)
      throw new ue("There is a multi type in the implicit list of a schema. Multi tags can only be listed as explicit.");
  }), n.forEach(function(o) {
    if (!(o instanceof ae))
      throw new ue("Specified list of YAML types (or a single Type object) contains a non-Type object.");
  });
  var i = Object.create(Ft.prototype);
  return i.implicit = (this.implicit || []).concat(t), i.explicit = (this.explicit || []).concat(n), i.compiledImplicit = Si(i, "implicit"), i.compiledExplicit = Si(i, "explicit"), i.compiledTypeMap = el(i.compiledImplicit, i.compiledExplicit), i;
};
var po = Ft, mo = new ae("tag:yaml.org,2002:str", {
  kind: "scalar",
  construct: function(e) {
    return e !== null ? e : "";
  }
}), go = new ae("tag:yaml.org,2002:seq", {
  kind: "sequence",
  construct: function(e) {
    return e !== null ? e : [];
  }
}), yo = new ae("tag:yaml.org,2002:map", {
  kind: "mapping",
  construct: function(e) {
    return e !== null ? e : {};
  }
}), vo = new po({
  explicit: [
    mo,
    go,
    yo
  ]
});
function rl(e) {
  if (e === null) return !0;
  var r = e.length;
  return r === 1 && e === "~" || r === 4 && (e === "null" || e === "Null" || e === "NULL");
}
function tl() {
  return null;
}
function nl(e) {
  return e === null;
}
var _o = new ae("tag:yaml.org,2002:null", {
  kind: "scalar",
  resolve: rl,
  construct: tl,
  predicate: nl,
  represent: {
    canonical: function() {
      return "~";
    },
    lowercase: function() {
      return "null";
    },
    uppercase: function() {
      return "NULL";
    },
    camelcase: function() {
      return "Null";
    },
    empty: function() {
      return "";
    }
  },
  defaultStyle: "lowercase"
});
function il(e) {
  if (e === null) return !1;
  var r = e.length;
  return r === 4 && (e === "true" || e === "True" || e === "TRUE") || r === 5 && (e === "false" || e === "False" || e === "FALSE");
}
function ol(e) {
  return e === "true" || e === "True" || e === "TRUE";
}
function sl(e) {
  return Object.prototype.toString.call(e) === "[object Boolean]";
}
var wo = new ae("tag:yaml.org,2002:bool", {
  kind: "scalar",
  resolve: il,
  construct: ol,
  predicate: sl,
  represent: {
    lowercase: function(e) {
      return e ? "true" : "false";
    },
    uppercase: function(e) {
      return e ? "TRUE" : "FALSE";
    },
    camelcase: function(e) {
      return e ? "True" : "False";
    }
  },
  defaultStyle: "lowercase"
});
function al(e) {
  return 48 <= e && e <= 57 || 65 <= e && e <= 70 || 97 <= e && e <= 102;
}
function ll(e) {
  return 48 <= e && e <= 55;
}
function cl(e) {
  return 48 <= e && e <= 57;
}
function ul(e) {
  if (e === null) return !1;
  var r = e.length, t = 0, n = !1, i;
  if (!r) return !1;
  if (i = e[t], (i === "-" || i === "+") && (i = e[++t]), i === "0") {
    if (t + 1 === r) return !0;
    if (i = e[++t], i === "b") {
      for (t++; t < r; t++)
        if (i = e[t], i !== "_") {
          if (i !== "0" && i !== "1") return !1;
          n = !0;
        }
      return n && i !== "_";
    }
    if (i === "x") {
      for (t++; t < r; t++)
        if (i = e[t], i !== "_") {
          if (!al(e.charCodeAt(t))) return !1;
          n = !0;
        }
      return n && i !== "_";
    }
    if (i === "o") {
      for (t++; t < r; t++)
        if (i = e[t], i !== "_") {
          if (!ll(e.charCodeAt(t))) return !1;
          n = !0;
        }
      return n && i !== "_";
    }
  }
  if (i === "_") return !1;
  for (; t < r; t++)
    if (i = e[t], i !== "_") {
      if (!cl(e.charCodeAt(t)))
        return !1;
      n = !0;
    }
  return !(!n || i === "_");
}
function fl(e) {
  var r = e, t = 1, n;
  if (r.indexOf("_") !== -1 && (r = r.replace(/_/g, "")), n = r[0], (n === "-" || n === "+") && (n === "-" && (t = -1), r = r.slice(1), n = r[0]), r === "0") return 0;
  if (n === "0") {
    if (r[1] === "b") return t * parseInt(r.slice(2), 2);
    if (r[1] === "x") return t * parseInt(r.slice(2), 16);
    if (r[1] === "o") return t * parseInt(r.slice(2), 8);
  }
  return t * parseInt(r, 10);
}
function dl(e) {
  return Object.prototype.toString.call(e) === "[object Number]" && e % 1 === 0 && !ne.isNegativeZero(e);
}
var bo = new ae("tag:yaml.org,2002:int", {
  kind: "scalar",
  resolve: ul,
  construct: fl,
  predicate: dl,
  represent: {
    binary: function(e) {
      return e >= 0 ? "0b" + e.toString(2) : "-0b" + e.toString(2).slice(1);
    },
    octal: function(e) {
      return e >= 0 ? "0o" + e.toString(8) : "-0o" + e.toString(8).slice(1);
    },
    decimal: function(e) {
      return e.toString(10);
    },
    /* eslint-disable max-len */
    hexadecimal: function(e) {
      return e >= 0 ? "0x" + e.toString(16).toUpperCase() : "-0x" + e.toString(16).toUpperCase().slice(1);
    }
  },
  defaultStyle: "decimal",
  styleAliases: {
    binary: [2, "bin"],
    octal: [8, "oct"],
    decimal: [10, "dec"],
    hexadecimal: [16, "hex"]
  }
}), hl = new RegExp(
  // 2.5e4, 2.5 and integers
  "^(?:[-+]?(?:[0-9][0-9_]*)(?:\\.[0-9_]*)?(?:[eE][-+]?[0-9]+)?|\\.[0-9_]+(?:[eE][-+]?[0-9]+)?|[-+]?\\.(?:inf|Inf|INF)|\\.(?:nan|NaN|NAN))$"
);
function pl(e) {
  return !(e === null || !hl.test(e) || // Quick hack to not allow integers end with `_`
  // Probably should update regexp & check speed
  e[e.length - 1] === "_");
}
function ml(e) {
  var r, t;
  return r = e.replace(/_/g, "").toLowerCase(), t = r[0] === "-" ? -1 : 1, "+-".indexOf(r[0]) >= 0 && (r = r.slice(1)), r === ".inf" ? t === 1 ? Number.POSITIVE_INFINITY : Number.NEGATIVE_INFINITY : r === ".nan" ? NaN : t * parseFloat(r, 10);
}
var gl = /^[-+]?[0-9]+e/;
function yl(e, r) {
  var t;
  if (isNaN(e))
    switch (r) {
      case "lowercase":
        return ".nan";
      case "uppercase":
        return ".NAN";
      case "camelcase":
        return ".NaN";
    }
  else if (Number.POSITIVE_INFINITY === e)
    switch (r) {
      case "lowercase":
        return ".inf";
      case "uppercase":
        return ".INF";
      case "camelcase":
        return ".Inf";
    }
  else if (Number.NEGATIVE_INFINITY === e)
    switch (r) {
      case "lowercase":
        return "-.inf";
      case "uppercase":
        return "-.INF";
      case "camelcase":
        return "-.Inf";
    }
  else if (ne.isNegativeZero(e))
    return "-0.0";
  return t = e.toString(10), gl.test(t) ? t.replace("e", ".e") : t;
}
function vl(e) {
  return Object.prototype.toString.call(e) === "[object Number]" && (e % 1 !== 0 || ne.isNegativeZero(e));
}
var Eo = new ae("tag:yaml.org,2002:float", {
  kind: "scalar",
  resolve: pl,
  construct: ml,
  predicate: vl,
  represent: yl,
  defaultStyle: "lowercase"
}), $o = vo.extend({
  implicit: [
    _o,
    wo,
    bo,
    Eo
  ]
}), So = $o, Po = new RegExp(
  "^([0-9][0-9][0-9][0-9])-([0-9][0-9])-([0-9][0-9])$"
), Ao = new RegExp(
  "^([0-9][0-9][0-9][0-9])-([0-9][0-9]?)-([0-9][0-9]?)(?:[Tt]|[ \\t]+)([0-9][0-9]?):([0-9][0-9]):([0-9][0-9])(?:\\.([0-9]*))?(?:[ \\t]*(Z|([-+])([0-9][0-9]?)(?::([0-9][0-9]))?))?$"
);
function _l(e) {
  return e === null ? !1 : Po.exec(e) !== null || Ao.exec(e) !== null;
}
function wl(e) {
  var r, t, n, i, o, s, a, c = 0, d = null, g, v, p;
  if (r = Po.exec(e), r === null && (r = Ao.exec(e)), r === null) throw new Error("Date resolve error");
  if (t = +r[1], n = +r[2] - 1, i = +r[3], !r[4])
    return new Date(Date.UTC(t, n, i));
  if (o = +r[4], s = +r[5], a = +r[6], r[7]) {
    for (c = r[7].slice(0, 3); c.length < 3; )
      c += "0";
    c = +c;
  }
  return r[9] && (g = +r[10], v = +(r[11] || 0), d = (g * 60 + v) * 6e4, r[9] === "-" && (d = -d)), p = new Date(Date.UTC(t, n, i, o, s, a, c)), d && p.setTime(p.getTime() - d), p;
}
function bl(e) {
  return e.toISOString();
}
var Ro = new ae("tag:yaml.org,2002:timestamp", {
  kind: "scalar",
  resolve: _l,
  construct: wl,
  instanceOf: Date,
  represent: bl
});
function El(e) {
  return e === "<<" || e === null;
}
var ko = new ae("tag:yaml.org,2002:merge", {
  kind: "scalar",
  resolve: El
}), Qt = `ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/=
\r`;
function $l(e) {
  if (e === null) return !1;
  var r, t, n = 0, i = e.length, o = Qt;
  for (t = 0; t < i; t++)
    if (r = o.indexOf(e.charAt(t)), !(r > 64)) {
      if (r < 0) return !1;
      n += 6;
    }
  return n % 8 === 0;
}
function Sl(e) {
  var r, t, n = e.replace(/[\r\n=]/g, ""), i = n.length, o = Qt, s = 0, a = [];
  for (r = 0; r < i; r++)
    r % 4 === 0 && r && (a.push(s >> 16 & 255), a.push(s >> 8 & 255), a.push(s & 255)), s = s << 6 | o.indexOf(n.charAt(r));
  return t = i % 4 * 6, t === 0 ? (a.push(s >> 16 & 255), a.push(s >> 8 & 255), a.push(s & 255)) : t === 18 ? (a.push(s >> 10 & 255), a.push(s >> 2 & 255)) : t === 12 && a.push(s >> 4 & 255), new Uint8Array(a);
}
function Pl(e) {
  var r = "", t = 0, n, i, o = e.length, s = Qt;
  for (n = 0; n < o; n++)
    n % 3 === 0 && n && (r += s[t >> 18 & 63], r += s[t >> 12 & 63], r += s[t >> 6 & 63], r += s[t & 63]), t = (t << 8) + e[n];
  return i = o % 3, i === 0 ? (r += s[t >> 18 & 63], r += s[t >> 12 & 63], r += s[t >> 6 & 63], r += s[t & 63]) : i === 2 ? (r += s[t >> 10 & 63], r += s[t >> 4 & 63], r += s[t << 2 & 63], r += s[64]) : i === 1 && (r += s[t >> 2 & 63], r += s[t << 4 & 63], r += s[64], r += s[64]), r;
}
function Al(e) {
  return Object.prototype.toString.call(e) === "[object Uint8Array]";
}
var Oo = new ae("tag:yaml.org,2002:binary", {
  kind: "scalar",
  resolve: $l,
  construct: Sl,
  predicate: Al,
  represent: Pl
}), Rl = Object.prototype.hasOwnProperty, kl = Object.prototype.toString;
function Ol(e) {
  if (e === null) return !0;
  var r = [], t, n, i, o, s, a = e;
  for (t = 0, n = a.length; t < n; t += 1) {
    if (i = a[t], s = !1, kl.call(i) !== "[object Object]") return !1;
    for (o in i)
      if (Rl.call(i, o))
        if (!s) s = !0;
        else return !1;
    if (!s) return !1;
    if (r.indexOf(o) === -1) r.push(o);
    else return !1;
  }
  return !0;
}
function Cl(e) {
  return e !== null ? e : [];
}
var Co = new ae("tag:yaml.org,2002:omap", {
  kind: "sequence",
  resolve: Ol,
  construct: Cl
}), Tl = Object.prototype.toString;
function Nl(e) {
  if (e === null) return !0;
  var r, t, n, i, o, s = e;
  for (o = new Array(s.length), r = 0, t = s.length; r < t; r += 1) {
    if (n = s[r], Tl.call(n) !== "[object Object]" || (i = Object.keys(n), i.length !== 1)) return !1;
    o[r] = [i[0], n[i[0]]];
  }
  return !0;
}
function Il(e) {
  if (e === null) return [];
  var r, t, n, i, o, s = e;
  for (o = new Array(s.length), r = 0, t = s.length; r < t; r += 1)
    n = s[r], i = Object.keys(n), o[r] = [i[0], n[i[0]]];
  return o;
}
var To = new ae("tag:yaml.org,2002:pairs", {
  kind: "sequence",
  resolve: Nl,
  construct: Il
}), xl = Object.prototype.hasOwnProperty;
function Dl(e) {
  if (e === null) return !0;
  var r, t = e;
  for (r in t)
    if (xl.call(t, r) && t[r] !== null)
      return !1;
  return !0;
}
function jl(e) {
  return e !== null ? e : {};
}
var No = new ae("tag:yaml.org,2002:set", {
  kind: "mapping",
  resolve: Dl,
  construct: jl
}), Xt = So.extend({
  implicit: [
    Ro,
    ko
  ],
  explicit: [
    Oo,
    Co,
    To,
    No
  ]
}), Ie = Object.prototype.hasOwnProperty, et = 1, Io = 2, xo = 3, rt = 4, Ot = 1, Ll = 2, Pi = 3, Fl = /[\x00-\x08\x0B\x0C\x0E-\x1F\x7F-\x84\x86-\x9F\uFFFE\uFFFF]|[\uD800-\uDBFF](?![\uDC00-\uDFFF])|(?:[^\uD800-\uDBFF]|^)[\uDC00-\uDFFF]/, Ml = /[\x85\u2028\u2029]/, ql = /[,\[\]\{\}]/, Do = /^(?:!|!!|![a-z\-]+!)$/i, jo = /^(?:!|[^,\[\]\{\}])(?:%[0-9a-f]{2}|[0-9a-z\-#;\/\?:@&=\+\$,_\.!~\*'\(\)\[\]])*$/i;
function Ai(e) {
  return Object.prototype.toString.call(e);
}
function Ee(e) {
  return e === 10 || e === 13;
}
function qe(e) {
  return e === 9 || e === 32;
}
function he(e) {
  return e === 9 || e === 32 || e === 10 || e === 13;
}
function We(e) {
  return e === 44 || e === 91 || e === 93 || e === 123 || e === 125;
}
function Ul(e) {
  var r;
  return 48 <= e && e <= 57 ? e - 48 : (r = e | 32, 97 <= r && r <= 102 ? r - 97 + 10 : -1);
}
function Bl(e) {
  return e === 120 ? 2 : e === 117 ? 4 : e === 85 ? 8 : 0;
}
function Vl(e) {
  return 48 <= e && e <= 57 ? e - 48 : -1;
}
function Ri(e) {
  return e === 48 ? "\0" : e === 97 ? "\x07" : e === 98 ? "\b" : e === 116 || e === 9 ? "	" : e === 110 ? `
` : e === 118 ? "\v" : e === 102 ? "\f" : e === 114 ? "\r" : e === 101 ? "\x1B" : e === 32 ? " " : e === 34 ? '"' : e === 47 ? "/" : e === 92 ? "\\" : e === 78 ? "" : e === 95 ? " " : e === 76 ? "\u2028" : e === 80 ? "\u2029" : "";
}
function Hl(e) {
  return e <= 65535 ? String.fromCharCode(e) : String.fromCharCode(
    (e - 65536 >> 10) + 55296,
    (e - 65536 & 1023) + 56320
  );
}
function Lo(e, r, t) {
  r === "__proto__" ? Object.defineProperty(e, r, {
    configurable: !0,
    enumerable: !0,
    writable: !0,
    value: t
  }) : e[r] = t;
}
var Fo = new Array(256), Mo = new Array(256);
for (var ze = 0; ze < 256; ze++)
  Fo[ze] = Ri(ze) ? 1 : 0, Mo[ze] = Ri(ze);
function Kl(e, r) {
  this.input = e, this.filename = r.filename || null, this.schema = r.schema || Xt, this.onWarning = r.onWarning || null, this.legacy = r.legacy || !1, this.json = r.json || !1, this.listener = r.listener || null, this.implicitTypes = this.schema.compiledImplicit, this.typeMap = this.schema.compiledTypeMap, this.length = e.length, this.position = 0, this.line = 0, this.lineStart = 0, this.lineIndent = 0, this.firstTabInLine = -1, this.documents = [];
}
function qo(e, r) {
  var t = {
    name: e.filename,
    buffer: e.input.slice(0, -1),
    // omit trailing \0
    position: e.position,
    line: e.line,
    column: e.position - e.lineStart
  };
  return t.snippet = Ya(t), new ue(r, t);
}
function V(e, r) {
  throw qo(e, r);
}
function tt(e, r) {
  e.onWarning && e.onWarning.call(null, qo(e, r));
}
var ki = {
  YAML: function(r, t, n) {
    var i, o, s;
    r.version !== null && V(r, "duplication of %YAML directive"), n.length !== 1 && V(r, "YAML directive accepts exactly one argument"), i = /^([0-9]+)\.([0-9]+)$/.exec(n[0]), i === null && V(r, "ill-formed argument of the YAML directive"), o = parseInt(i[1], 10), s = parseInt(i[2], 10), o !== 1 && V(r, "unacceptable YAML version of the document"), r.version = n[0], r.checkLineBreaks = s < 2, s !== 1 && s !== 2 && tt(r, "unsupported YAML version of the document");
  },
  TAG: function(r, t, n) {
    var i, o;
    n.length !== 2 && V(r, "TAG directive accepts exactly two arguments"), i = n[0], o = n[1], Do.test(i) || V(r, "ill-formed tag handle (first argument) of the TAG directive"), Ie.call(r.tagMap, i) && V(r, 'there is a previously declared suffix for "' + i + '" tag handle'), jo.test(o) || V(r, "ill-formed tag prefix (second argument) of the TAG directive");
    try {
      o = decodeURIComponent(o);
    } catch {
      V(r, "tag prefix is malformed: " + o);
    }
    r.tagMap[i] = o;
  }
};
function Te(e, r, t, n) {
  var i, o, s, a;
  if (r < t) {
    if (a = e.input.slice(r, t), n)
      for (i = 0, o = a.length; i < o; i += 1)
        s = a.charCodeAt(i), s === 9 || 32 <= s && s <= 1114111 || V(e, "expected valid JSON character");
    else Fl.test(a) && V(e, "the stream contains non-printable characters");
    e.result += a;
  }
}
function Oi(e, r, t, n) {
  var i, o, s, a;
  for (ne.isObject(t) || V(e, "cannot merge mappings; the provided source object is unacceptable"), i = Object.keys(t), s = 0, a = i.length; s < a; s += 1)
    o = i[s], Ie.call(r, o) || (Lo(r, o, t[o]), n[o] = !0);
}
function Ye(e, r, t, n, i, o, s, a, c) {
  var d, g;
  if (Array.isArray(i))
    for (i = Array.prototype.slice.call(i), d = 0, g = i.length; d < g; d += 1)
      Array.isArray(i[d]) && V(e, "nested arrays are not supported inside keys"), typeof i == "object" && Ai(i[d]) === "[object Object]" && (i[d] = "[object Object]");
  if (typeof i == "object" && Ai(i) === "[object Object]" && (i = "[object Object]"), i = String(i), r === null && (r = {}), n === "tag:yaml.org,2002:merge")
    if (Array.isArray(o))
      for (d = 0, g = o.length; d < g; d += 1)
        Oi(e, r, o[d], t);
    else
      Oi(e, r, o, t);
  else
    !e.json && !Ie.call(t, i) && Ie.call(r, i) && (e.line = s || e.line, e.lineStart = a || e.lineStart, e.position = c || e.position, V(e, "duplicated mapping key")), Lo(r, i, o), delete t[i];
  return r;
}
function Zt(e) {
  var r;
  r = e.input.charCodeAt(e.position), r === 10 ? e.position++ : r === 13 ? (e.position++, e.input.charCodeAt(e.position) === 10 && e.position++) : V(e, "a line break is expected"), e.line += 1, e.lineStart = e.position, e.firstTabInLine = -1;
}
function re(e, r, t) {
  for (var n = 0, i = e.input.charCodeAt(e.position); i !== 0; ) {
    for (; qe(i); )
      i === 9 && e.firstTabInLine === -1 && (e.firstTabInLine = e.position), i = e.input.charCodeAt(++e.position);
    if (r && i === 35)
      do
        i = e.input.charCodeAt(++e.position);
      while (i !== 10 && i !== 13 && i !== 0);
    if (Ee(i))
      for (Zt(e), i = e.input.charCodeAt(e.position), n++, e.lineIndent = 0; i === 32; )
        e.lineIndent++, i = e.input.charCodeAt(++e.position);
    else
      break;
  }
  return t !== -1 && n !== 0 && e.lineIndent < t && tt(e, "deficient indentation"), n;
}
function dt(e) {
  var r = e.position, t;
  return t = e.input.charCodeAt(r), !!((t === 45 || t === 46) && t === e.input.charCodeAt(r + 1) && t === e.input.charCodeAt(r + 2) && (r += 3, t = e.input.charCodeAt(r), t === 0 || he(t)));
}
function en(e, r) {
  r === 1 ? e.result += " " : r > 1 && (e.result += ne.repeat(`
`, r - 1));
}
function zl(e, r, t) {
  var n, i, o, s, a, c, d, g, v = e.kind, p = e.result, y;
  if (y = e.input.charCodeAt(e.position), he(y) || We(y) || y === 35 || y === 38 || y === 42 || y === 33 || y === 124 || y === 62 || y === 39 || y === 34 || y === 37 || y === 64 || y === 96 || (y === 63 || y === 45) && (i = e.input.charCodeAt(e.position + 1), he(i) || t && We(i)))
    return !1;
  for (e.kind = "scalar", e.result = "", o = s = e.position, a = !1; y !== 0; ) {
    if (y === 58) {
      if (i = e.input.charCodeAt(e.position + 1), he(i) || t && We(i))
        break;
    } else if (y === 35) {
      if (n = e.input.charCodeAt(e.position - 1), he(n))
        break;
    } else {
      if (e.position === e.lineStart && dt(e) || t && We(y))
        break;
      if (Ee(y))
        if (c = e.line, d = e.lineStart, g = e.lineIndent, re(e, !1, -1), e.lineIndent >= r) {
          a = !0, y = e.input.charCodeAt(e.position);
          continue;
        } else {
          e.position = s, e.line = c, e.lineStart = d, e.lineIndent = g;
          break;
        }
    }
    a && (Te(e, o, s, !1), en(e, e.line - c), o = s = e.position, a = !1), qe(y) || (s = e.position + 1), y = e.input.charCodeAt(++e.position);
  }
  return Te(e, o, s, !1), e.result ? !0 : (e.kind = v, e.result = p, !1);
}
function Gl(e, r) {
  var t, n, i;
  if (t = e.input.charCodeAt(e.position), t !== 39)
    return !1;
  for (e.kind = "scalar", e.result = "", e.position++, n = i = e.position; (t = e.input.charCodeAt(e.position)) !== 0; )
    if (t === 39)
      if (Te(e, n, e.position, !0), t = e.input.charCodeAt(++e.position), t === 39)
        n = e.position, e.position++, i = e.position;
      else
        return !0;
    else Ee(t) ? (Te(e, n, i, !0), en(e, re(e, !1, r)), n = i = e.position) : e.position === e.lineStart && dt(e) ? V(e, "unexpected end of the document within a single quoted scalar") : (e.position++, i = e.position);
  V(e, "unexpected end of the stream within a single quoted scalar");
}
function Wl(e, r) {
  var t, n, i, o, s, a;
  if (a = e.input.charCodeAt(e.position), a !== 34)
    return !1;
  for (e.kind = "scalar", e.result = "", e.position++, t = n = e.position; (a = e.input.charCodeAt(e.position)) !== 0; ) {
    if (a === 34)
      return Te(e, t, e.position, !0), e.position++, !0;
    if (a === 92) {
      if (Te(e, t, e.position, !0), a = e.input.charCodeAt(++e.position), Ee(a))
        re(e, !1, r);
      else if (a < 256 && Fo[a])
        e.result += Mo[a], e.position++;
      else if ((s = Bl(a)) > 0) {
        for (i = s, o = 0; i > 0; i--)
          a = e.input.charCodeAt(++e.position), (s = Ul(a)) >= 0 ? o = (o << 4) + s : V(e, "expected hexadecimal character");
        e.result += Hl(o), e.position++;
      } else
        V(e, "unknown escape sequence");
      t = n = e.position;
    } else Ee(a) ? (Te(e, t, n, !0), en(e, re(e, !1, r)), t = n = e.position) : e.position === e.lineStart && dt(e) ? V(e, "unexpected end of the document within a double quoted scalar") : (e.position++, n = e.position);
  }
  V(e, "unexpected end of the stream within a double quoted scalar");
}
function Yl(e, r) {
  var t = !0, n, i, o, s = e.tag, a, c = e.anchor, d, g, v, p, y, _ = /* @__PURE__ */ Object.create(null), w, u, h, l;
  if (l = e.input.charCodeAt(e.position), l === 91)
    g = 93, y = !1, a = [];
  else if (l === 123)
    g = 125, y = !0, a = {};
  else
    return !1;
  for (e.anchor !== null && (e.anchorMap[e.anchor] = a), l = e.input.charCodeAt(++e.position); l !== 0; ) {
    if (re(e, !0, r), l = e.input.charCodeAt(e.position), l === g)
      return e.position++, e.tag = s, e.anchor = c, e.kind = y ? "mapping" : "sequence", e.result = a, !0;
    t ? l === 44 && V(e, "expected the node content, but found ','") : V(e, "missed comma between flow collection entries"), u = w = h = null, v = p = !1, l === 63 && (d = e.input.charCodeAt(e.position + 1), he(d) && (v = p = !0, e.position++, re(e, !0, r))), n = e.line, i = e.lineStart, o = e.position, Ze(e, r, et, !1, !0), u = e.tag, w = e.result, re(e, !0, r), l = e.input.charCodeAt(e.position), (p || e.line === n) && l === 58 && (v = !0, l = e.input.charCodeAt(++e.position), re(e, !0, r), Ze(e, r, et, !1, !0), h = e.result), y ? Ye(e, a, _, u, w, h, n, i, o) : v ? a.push(Ye(e, null, _, u, w, h, n, i, o)) : a.push(w), re(e, !0, r), l = e.input.charCodeAt(e.position), l === 44 ? (t = !0, l = e.input.charCodeAt(++e.position)) : t = !1;
  }
  V(e, "unexpected end of the stream within a flow collection");
}
function Jl(e, r) {
  var t, n, i = Ot, o = !1, s = !1, a = r, c = 0, d = !1, g, v;
  if (v = e.input.charCodeAt(e.position), v === 124)
    n = !1;
  else if (v === 62)
    n = !0;
  else
    return !1;
  for (e.kind = "scalar", e.result = ""; v !== 0; )
    if (v = e.input.charCodeAt(++e.position), v === 43 || v === 45)
      Ot === i ? i = v === 43 ? Pi : Ll : V(e, "repeat of a chomping mode identifier");
    else if ((g = Vl(v)) >= 0)
      g === 0 ? V(e, "bad explicit indentation width of a block scalar; it cannot be less than one") : s ? V(e, "repeat of an indentation width identifier") : (a = r + g - 1, s = !0);
    else
      break;
  if (qe(v)) {
    do
      v = e.input.charCodeAt(++e.position);
    while (qe(v));
    if (v === 35)
      do
        v = e.input.charCodeAt(++e.position);
      while (!Ee(v) && v !== 0);
  }
  for (; v !== 0; ) {
    for (Zt(e), e.lineIndent = 0, v = e.input.charCodeAt(e.position); (!s || e.lineIndent < a) && v === 32; )
      e.lineIndent++, v = e.input.charCodeAt(++e.position);
    if (!s && e.lineIndent > a && (a = e.lineIndent), Ee(v)) {
      c++;
      continue;
    }
    if (e.lineIndent < a) {
      i === Pi ? e.result += ne.repeat(`
`, o ? 1 + c : c) : i === Ot && o && (e.result += `
`);
      break;
    }
    for (n ? qe(v) ? (d = !0, e.result += ne.repeat(`
`, o ? 1 + c : c)) : d ? (d = !1, e.result += ne.repeat(`
`, c + 1)) : c === 0 ? o && (e.result += " ") : e.result += ne.repeat(`
`, c) : e.result += ne.repeat(`
`, o ? 1 + c : c), o = !0, s = !0, c = 0, t = e.position; !Ee(v) && v !== 0; )
      v = e.input.charCodeAt(++e.position);
    Te(e, t, e.position, !1);
  }
  return !0;
}
function Ci(e, r) {
  var t, n = e.tag, i = e.anchor, o = [], s, a = !1, c;
  if (e.firstTabInLine !== -1) return !1;
  for (e.anchor !== null && (e.anchorMap[e.anchor] = o), c = e.input.charCodeAt(e.position); c !== 0 && (e.firstTabInLine !== -1 && (e.position = e.firstTabInLine, V(e, "tab characters must not be used in indentation")), !(c !== 45 || (s = e.input.charCodeAt(e.position + 1), !he(s)))); ) {
    if (a = !0, e.position++, re(e, !0, -1) && e.lineIndent <= r) {
      o.push(null), c = e.input.charCodeAt(e.position);
      continue;
    }
    if (t = e.line, Ze(e, r, xo, !1, !0), o.push(e.result), re(e, !0, -1), c = e.input.charCodeAt(e.position), (e.line === t || e.lineIndent > r) && c !== 0)
      V(e, "bad indentation of a sequence entry");
    else if (e.lineIndent < r)
      break;
  }
  return a ? (e.tag = n, e.anchor = i, e.kind = "sequence", e.result = o, !0) : !1;
}
function Ql(e, r, t) {
  var n, i, o, s, a, c, d = e.tag, g = e.anchor, v = {}, p = /* @__PURE__ */ Object.create(null), y = null, _ = null, w = null, u = !1, h = !1, l;
  if (e.firstTabInLine !== -1) return !1;
  for (e.anchor !== null && (e.anchorMap[e.anchor] = v), l = e.input.charCodeAt(e.position); l !== 0; ) {
    if (!u && e.firstTabInLine !== -1 && (e.position = e.firstTabInLine, V(e, "tab characters must not be used in indentation")), n = e.input.charCodeAt(e.position + 1), o = e.line, (l === 63 || l === 58) && he(n))
      l === 63 ? (u && (Ye(e, v, p, y, _, null, s, a, c), y = _ = w = null), h = !0, u = !0, i = !0) : u ? (u = !1, i = !0) : V(e, "incomplete explicit mapping pair; a key node is missed; or followed by a non-tabulated empty line"), e.position += 1, l = n;
    else {
      if (s = e.line, a = e.lineStart, c = e.position, !Ze(e, t, Io, !1, !0))
        break;
      if (e.line === o) {
        for (l = e.input.charCodeAt(e.position); qe(l); )
          l = e.input.charCodeAt(++e.position);
        if (l === 58)
          l = e.input.charCodeAt(++e.position), he(l) || V(e, "a whitespace character is expected after the key-value separator within a block mapping"), u && (Ye(e, v, p, y, _, null, s, a, c), y = _ = w = null), h = !0, u = !1, i = !1, y = e.tag, _ = e.result;
        else if (h)
          V(e, "can not read an implicit mapping pair; a colon is missed");
        else
          return e.tag = d, e.anchor = g, !0;
      } else if (h)
        V(e, "can not read a block mapping entry; a multiline key may not be an implicit key");
      else
        return e.tag = d, e.anchor = g, !0;
    }
    if ((e.line === o || e.lineIndent > r) && (u && (s = e.line, a = e.lineStart, c = e.position), Ze(e, r, rt, !0, i) && (u ? _ = e.result : w = e.result), u || (Ye(e, v, p, y, _, w, s, a, c), y = _ = w = null), re(e, !0, -1), l = e.input.charCodeAt(e.position)), (e.line === o || e.lineIndent > r) && l !== 0)
      V(e, "bad indentation of a mapping entry");
    else if (e.lineIndent < r)
      break;
  }
  return u && Ye(e, v, p, y, _, null, s, a, c), h && (e.tag = d, e.anchor = g, e.kind = "mapping", e.result = v), h;
}
function Xl(e) {
  var r, t = !1, n = !1, i, o, s;
  if (s = e.input.charCodeAt(e.position), s !== 33) return !1;
  if (e.tag !== null && V(e, "duplication of a tag property"), s = e.input.charCodeAt(++e.position), s === 60 ? (t = !0, s = e.input.charCodeAt(++e.position)) : s === 33 ? (n = !0, i = "!!", s = e.input.charCodeAt(++e.position)) : i = "!", r = e.position, t) {
    do
      s = e.input.charCodeAt(++e.position);
    while (s !== 0 && s !== 62);
    e.position < e.length ? (o = e.input.slice(r, e.position), s = e.input.charCodeAt(++e.position)) : V(e, "unexpected end of the stream within a verbatim tag");
  } else {
    for (; s !== 0 && !he(s); )
      s === 33 && (n ? V(e, "tag suffix cannot contain exclamation marks") : (i = e.input.slice(r - 1, e.position + 1), Do.test(i) || V(e, "named tag handle cannot contain such characters"), n = !0, r = e.position + 1)), s = e.input.charCodeAt(++e.position);
    o = e.input.slice(r, e.position), ql.test(o) && V(e, "tag suffix cannot contain flow indicator characters");
  }
  o && !jo.test(o) && V(e, "tag name cannot contain such characters: " + o);
  try {
    o = decodeURIComponent(o);
  } catch {
    V(e, "tag name is malformed: " + o);
  }
  return t ? e.tag = o : Ie.call(e.tagMap, i) ? e.tag = e.tagMap[i] + o : i === "!" ? e.tag = "!" + o : i === "!!" ? e.tag = "tag:yaml.org,2002:" + o : V(e, 'undeclared tag handle "' + i + '"'), !0;
}
function Zl(e) {
  var r, t;
  if (t = e.input.charCodeAt(e.position), t !== 38) return !1;
  for (e.anchor !== null && V(e, "duplication of an anchor property"), t = e.input.charCodeAt(++e.position), r = e.position; t !== 0 && !he(t) && !We(t); )
    t = e.input.charCodeAt(++e.position);
  return e.position === r && V(e, "name of an anchor node must contain at least one character"), e.anchor = e.input.slice(r, e.position), !0;
}
function ec(e) {
  var r, t, n;
  if (n = e.input.charCodeAt(e.position), n !== 42) return !1;
  for (n = e.input.charCodeAt(++e.position), r = e.position; n !== 0 && !he(n) && !We(n); )
    n = e.input.charCodeAt(++e.position);
  return e.position === r && V(e, "name of an alias node must contain at least one character"), t = e.input.slice(r, e.position), Ie.call(e.anchorMap, t) || V(e, 'unidentified alias "' + t + '"'), e.result = e.anchorMap[t], re(e, !0, -1), !0;
}
function Ze(e, r, t, n, i) {
  var o, s, a, c = 1, d = !1, g = !1, v, p, y, _, w, u;
  if (e.listener !== null && e.listener("open", e), e.tag = null, e.anchor = null, e.kind = null, e.result = null, o = s = a = rt === t || xo === t, n && re(e, !0, -1) && (d = !0, e.lineIndent > r ? c = 1 : e.lineIndent === r ? c = 0 : e.lineIndent < r && (c = -1)), c === 1)
    for (; Xl(e) || Zl(e); )
      re(e, !0, -1) ? (d = !0, a = o, e.lineIndent > r ? c = 1 : e.lineIndent === r ? c = 0 : e.lineIndent < r && (c = -1)) : a = !1;
  if (a && (a = d || i), (c === 1 || rt === t) && (et === t || Io === t ? w = r : w = r + 1, u = e.position - e.lineStart, c === 1 ? a && (Ci(e, u) || Ql(e, u, w)) || Yl(e, w) ? g = !0 : (s && Jl(e, w) || Gl(e, w) || Wl(e, w) ? g = !0 : ec(e) ? (g = !0, (e.tag !== null || e.anchor !== null) && V(e, "alias node should not have any properties")) : zl(e, w, et === t) && (g = !0, e.tag === null && (e.tag = "?")), e.anchor !== null && (e.anchorMap[e.anchor] = e.result)) : c === 0 && (g = a && Ci(e, u))), e.tag === null)
    e.anchor !== null && (e.anchorMap[e.anchor] = e.result);
  else if (e.tag === "?") {
    for (e.result !== null && e.kind !== "scalar" && V(e, 'unacceptable node kind for !<?> tag; it should be "scalar", not "' + e.kind + '"'), v = 0, p = e.implicitTypes.length; v < p; v += 1)
      if (_ = e.implicitTypes[v], _.resolve(e.result)) {
        e.result = _.construct(e.result), e.tag = _.tag, e.anchor !== null && (e.anchorMap[e.anchor] = e.result);
        break;
      }
  } else if (e.tag !== "!") {
    if (Ie.call(e.typeMap[e.kind || "fallback"], e.tag))
      _ = e.typeMap[e.kind || "fallback"][e.tag];
    else
      for (_ = null, y = e.typeMap.multi[e.kind || "fallback"], v = 0, p = y.length; v < p; v += 1)
        if (e.tag.slice(0, y[v].tag.length) === y[v].tag) {
          _ = y[v];
          break;
        }
    _ || V(e, "unknown tag !<" + e.tag + ">"), e.result !== null && _.kind !== e.kind && V(e, "unacceptable node kind for !<" + e.tag + '> tag; it should be "' + _.kind + '", not "' + e.kind + '"'), _.resolve(e.result, e.tag) ? (e.result = _.construct(e.result, e.tag), e.anchor !== null && (e.anchorMap[e.anchor] = e.result)) : V(e, "cannot resolve a node with !<" + e.tag + "> explicit tag");
  }
  return e.listener !== null && e.listener("close", e), e.tag !== null || e.anchor !== null || g;
}
function rc(e) {
  var r = e.position, t, n, i, o = !1, s;
  for (e.version = null, e.checkLineBreaks = e.legacy, e.tagMap = /* @__PURE__ */ Object.create(null), e.anchorMap = /* @__PURE__ */ Object.create(null); (s = e.input.charCodeAt(e.position)) !== 0 && (re(e, !0, -1), s = e.input.charCodeAt(e.position), !(e.lineIndent > 0 || s !== 37)); ) {
    for (o = !0, s = e.input.charCodeAt(++e.position), t = e.position; s !== 0 && !he(s); )
      s = e.input.charCodeAt(++e.position);
    for (n = e.input.slice(t, e.position), i = [], n.length < 1 && V(e, "directive name must not be less than one character in length"); s !== 0; ) {
      for (; qe(s); )
        s = e.input.charCodeAt(++e.position);
      if (s === 35) {
        do
          s = e.input.charCodeAt(++e.position);
        while (s !== 0 && !Ee(s));
        break;
      }
      if (Ee(s)) break;
      for (t = e.position; s !== 0 && !he(s); )
        s = e.input.charCodeAt(++e.position);
      i.push(e.input.slice(t, e.position));
    }
    s !== 0 && Zt(e), Ie.call(ki, n) ? ki[n](e, n, i) : tt(e, 'unknown document directive "' + n + '"');
  }
  if (re(e, !0, -1), e.lineIndent === 0 && e.input.charCodeAt(e.position) === 45 && e.input.charCodeAt(e.position + 1) === 45 && e.input.charCodeAt(e.position + 2) === 45 ? (e.position += 3, re(e, !0, -1)) : o && V(e, "directives end mark is expected"), Ze(e, e.lineIndent - 1, rt, !1, !0), re(e, !0, -1), e.checkLineBreaks && Ml.test(e.input.slice(r, e.position)) && tt(e, "non-ASCII line breaks are interpreted as content"), e.documents.push(e.result), e.position === e.lineStart && dt(e)) {
    e.input.charCodeAt(e.position) === 46 && (e.position += 3, re(e, !0, -1));
    return;
  }
  if (e.position < e.length - 1)
    V(e, "end of the stream or a document separator is expected");
  else
    return;
}
function Uo(e, r) {
  e = String(e), r = r || {}, e.length !== 0 && (e.charCodeAt(e.length - 1) !== 10 && e.charCodeAt(e.length - 1) !== 13 && (e += `
`), e.charCodeAt(0) === 65279 && (e = e.slice(1)));
  var t = new Kl(e, r), n = e.indexOf("\0");
  for (n !== -1 && (t.position = n, V(t, "null byte is not allowed in input")), t.input += "\0"; t.input.charCodeAt(t.position) === 32; )
    t.lineIndent += 1, t.position += 1;
  for (; t.position < t.length - 1; )
    rc(t);
  return t.documents;
}
function tc(e, r, t) {
  r !== null && typeof r == "object" && typeof t > "u" && (t = r, r = null);
  var n = Uo(e, t);
  if (typeof r != "function")
    return n;
  for (var i = 0, o = n.length; i < o; i += 1)
    r(n[i]);
}
function nc(e, r) {
  var t = Uo(e, r);
  if (t.length !== 0) {
    if (t.length === 1)
      return t[0];
    throw new ue("expected a single document in the stream, but found more");
  }
}
var ic = tc, oc = nc, Bo = {
  loadAll: ic,
  load: oc
}, Vo = Object.prototype.toString, Ho = Object.prototype.hasOwnProperty, rn = 65279, sc = 9, cr = 10, ac = 13, lc = 32, cc = 33, uc = 34, Mt = 35, fc = 37, dc = 38, hc = 39, pc = 42, Ko = 44, mc = 45, nt = 58, gc = 61, yc = 62, vc = 63, _c = 64, zo = 91, Go = 93, wc = 96, Wo = 123, bc = 124, Yo = 125, le = {};
le[0] = "\\0";
le[7] = "\\a";
le[8] = "\\b";
le[9] = "\\t";
le[10] = "\\n";
le[11] = "\\v";
le[12] = "\\f";
le[13] = "\\r";
le[27] = "\\e";
le[34] = '\\"';
le[92] = "\\\\";
le[133] = "\\N";
le[160] = "\\_";
le[8232] = "\\L";
le[8233] = "\\P";
var Ec = [
  "y",
  "Y",
  "yes",
  "Yes",
  "YES",
  "on",
  "On",
  "ON",
  "n",
  "N",
  "no",
  "No",
  "NO",
  "off",
  "Off",
  "OFF"
], $c = /^[-+]?[0-9_]+(?::[0-9_]+)+(?:\.[0-9_]*)?$/;
function Sc(e, r) {
  var t, n, i, o, s, a, c;
  if (r === null) return {};
  for (t = {}, n = Object.keys(r), i = 0, o = n.length; i < o; i += 1)
    s = n[i], a = String(r[s]), s.slice(0, 2) === "!!" && (s = "tag:yaml.org,2002:" + s.slice(2)), c = e.compiledTypeMap.fallback[s], c && Ho.call(c.styleAliases, a) && (a = c.styleAliases[a]), t[s] = a;
  return t;
}
function Pc(e) {
  var r, t, n;
  if (r = e.toString(16).toUpperCase(), e <= 255)
    t = "x", n = 2;
  else if (e <= 65535)
    t = "u", n = 4;
  else if (e <= 4294967295)
    t = "U", n = 8;
  else
    throw new ue("code point within a string may not be greater than 0xFFFFFFFF");
  return "\\" + t + ne.repeat("0", n - r.length) + r;
}
var Ac = 1, ur = 2;
function Rc(e) {
  this.schema = e.schema || Xt, this.indent = Math.max(1, e.indent || 2), this.noArrayIndent = e.noArrayIndent || !1, this.skipInvalid = e.skipInvalid || !1, this.flowLevel = ne.isNothing(e.flowLevel) ? -1 : e.flowLevel, this.styleMap = Sc(this.schema, e.styles || null), this.sortKeys = e.sortKeys || !1, this.lineWidth = e.lineWidth || 80, this.noRefs = e.noRefs || !1, this.noCompatMode = e.noCompatMode || !1, this.condenseFlow = e.condenseFlow || !1, this.quotingType = e.quotingType === '"' ? ur : Ac, this.forceQuotes = e.forceQuotes || !1, this.replacer = typeof e.replacer == "function" ? e.replacer : null, this.implicitTypes = this.schema.compiledImplicit, this.explicitTypes = this.schema.compiledExplicit, this.tag = null, this.result = "", this.duplicates = [], this.usedDuplicates = null;
}
function Ti(e, r) {
  for (var t = ne.repeat(" ", r), n = 0, i = -1, o = "", s, a = e.length; n < a; )
    i = e.indexOf(`
`, n), i === -1 ? (s = e.slice(n), n = a) : (s = e.slice(n, i + 1), n = i + 1), s.length && s !== `
` && (o += t), o += s;
  return o;
}
function qt(e, r) {
  return `
` + ne.repeat(" ", e.indent * r);
}
function kc(e, r) {
  var t, n, i;
  for (t = 0, n = e.implicitTypes.length; t < n; t += 1)
    if (i = e.implicitTypes[t], i.resolve(r))
      return !0;
  return !1;
}
function it(e) {
  return e === lc || e === sc;
}
function fr(e) {
  return 32 <= e && e <= 126 || 161 <= e && e <= 55295 && e !== 8232 && e !== 8233 || 57344 <= e && e <= 65533 && e !== rn || 65536 <= e && e <= 1114111;
}
function Ni(e) {
  return fr(e) && e !== rn && e !== ac && e !== cr;
}
function Ii(e, r, t) {
  var n = Ni(e), i = n && !it(e);
  return (
    // ns-plain-safe
    (t ? (
      // c = flow-in
      n
    ) : n && e !== Ko && e !== zo && e !== Go && e !== Wo && e !== Yo) && e !== Mt && !(r === nt && !i) || Ni(r) && !it(r) && e === Mt || r === nt && i
  );
}
function Oc(e) {
  return fr(e) && e !== rn && !it(e) && e !== mc && e !== vc && e !== nt && e !== Ko && e !== zo && e !== Go && e !== Wo && e !== Yo && e !== Mt && e !== dc && e !== pc && e !== cc && e !== bc && e !== gc && e !== yc && e !== hc && e !== uc && e !== fc && e !== _c && e !== wc;
}
function Cc(e) {
  return !it(e) && e !== nt;
}
function or(e, r) {
  var t = e.charCodeAt(r), n;
  return t >= 55296 && t <= 56319 && r + 1 < e.length && (n = e.charCodeAt(r + 1), n >= 56320 && n <= 57343) ? (t - 55296) * 1024 + n - 56320 + 65536 : t;
}
function Jo(e) {
  var r = /^\n* /;
  return r.test(e);
}
var Qo = 1, Ut = 2, Xo = 3, Zo = 4, Ge = 5;
function Tc(e, r, t, n, i, o, s, a) {
  var c, d = 0, g = null, v = !1, p = !1, y = n !== -1, _ = -1, w = Oc(or(e, 0)) && Cc(or(e, e.length - 1));
  if (r || s)
    for (c = 0; c < e.length; d >= 65536 ? c += 2 : c++) {
      if (d = or(e, c), !fr(d))
        return Ge;
      w = w && Ii(d, g, a), g = d;
    }
  else {
    for (c = 0; c < e.length; d >= 65536 ? c += 2 : c++) {
      if (d = or(e, c), d === cr)
        v = !0, y && (p = p || // Foldable line = too long, and not more-indented.
        c - _ - 1 > n && e[_ + 1] !== " ", _ = c);
      else if (!fr(d))
        return Ge;
      w = w && Ii(d, g, a), g = d;
    }
    p = p || y && c - _ - 1 > n && e[_ + 1] !== " ";
  }
  return !v && !p ? w && !s && !i(e) ? Qo : o === ur ? Ge : Ut : t > 9 && Jo(e) ? Ge : s ? o === ur ? Ge : Ut : p ? Zo : Xo;
}
function Nc(e, r, t, n, i) {
  e.dump = (function() {
    if (r.length === 0)
      return e.quotingType === ur ? '""' : "''";
    if (!e.noCompatMode && (Ec.indexOf(r) !== -1 || $c.test(r)))
      return e.quotingType === ur ? '"' + r + '"' : "'" + r + "'";
    var o = e.indent * Math.max(1, t), s = e.lineWidth === -1 ? -1 : Math.max(Math.min(e.lineWidth, 40), e.lineWidth - o), a = n || e.flowLevel > -1 && t >= e.flowLevel;
    function c(d) {
      return kc(e, d);
    }
    switch (Tc(
      r,
      a,
      e.indent,
      s,
      c,
      e.quotingType,
      e.forceQuotes && !n,
      i
    )) {
      case Qo:
        return r;
      case Ut:
        return "'" + r.replace(/'/g, "''") + "'";
      case Xo:
        return "|" + xi(r, e.indent) + Di(Ti(r, o));
      case Zo:
        return ">" + xi(r, e.indent) + Di(Ti(Ic(r, s), o));
      case Ge:
        return '"' + xc(r) + '"';
      default:
        throw new ue("impossible error: invalid scalar style");
    }
  })();
}
function xi(e, r) {
  var t = Jo(e) ? String(r) : "", n = e[e.length - 1] === `
`, i = n && (e[e.length - 2] === `
` || e === `
`), o = i ? "+" : n ? "" : "-";
  return t + o + `
`;
}
function Di(e) {
  return e[e.length - 1] === `
` ? e.slice(0, -1) : e;
}
function Ic(e, r) {
  for (var t = /(\n+)([^\n]*)/g, n = (function() {
    var d = e.indexOf(`
`);
    return d = d !== -1 ? d : e.length, t.lastIndex = d, ji(e.slice(0, d), r);
  })(), i = e[0] === `
` || e[0] === " ", o, s; s = t.exec(e); ) {
    var a = s[1], c = s[2];
    o = c[0] === " ", n += a + (!i && !o && c !== "" ? `
` : "") + ji(c, r), i = o;
  }
  return n;
}
function ji(e, r) {
  if (e === "" || e[0] === " ") return e;
  for (var t = / [^ ]/g, n, i = 0, o, s = 0, a = 0, c = ""; n = t.exec(e); )
    a = n.index, a - i > r && (o = s > i ? s : a, c += `
` + e.slice(i, o), i = o + 1), s = a;
  return c += `
`, e.length - i > r && s > i ? c += e.slice(i, s) + `
` + e.slice(s + 1) : c += e.slice(i), c.slice(1);
}
function xc(e) {
  for (var r = "", t = 0, n, i = 0; i < e.length; t >= 65536 ? i += 2 : i++)
    t = or(e, i), n = le[t], !n && fr(t) ? (r += e[i], t >= 65536 && (r += e[i + 1])) : r += n || Pc(t);
  return r;
}
function Dc(e, r, t) {
  var n = "", i = e.tag, o, s, a;
  for (o = 0, s = t.length; o < s; o += 1)
    a = t[o], e.replacer && (a = e.replacer.call(t, String(o), a)), (Re(e, r, a, !1, !1) || typeof a > "u" && Re(e, r, null, !1, !1)) && (n !== "" && (n += "," + (e.condenseFlow ? "" : " ")), n += e.dump);
  e.tag = i, e.dump = "[" + n + "]";
}
function Li(e, r, t, n) {
  var i = "", o = e.tag, s, a, c;
  for (s = 0, a = t.length; s < a; s += 1)
    c = t[s], e.replacer && (c = e.replacer.call(t, String(s), c)), (Re(e, r + 1, c, !0, !0, !1, !0) || typeof c > "u" && Re(e, r + 1, null, !0, !0, !1, !0)) && ((!n || i !== "") && (i += qt(e, r)), e.dump && cr === e.dump.charCodeAt(0) ? i += "-" : i += "- ", i += e.dump);
  e.tag = o, e.dump = i || "[]";
}
function jc(e, r, t) {
  var n = "", i = e.tag, o = Object.keys(t), s, a, c, d, g;
  for (s = 0, a = o.length; s < a; s += 1)
    g = "", n !== "" && (g += ", "), e.condenseFlow && (g += '"'), c = o[s], d = t[c], e.replacer && (d = e.replacer.call(t, c, d)), Re(e, r, c, !1, !1) && (e.dump.length > 1024 && (g += "? "), g += e.dump + (e.condenseFlow ? '"' : "") + ":" + (e.condenseFlow ? "" : " "), Re(e, r, d, !1, !1) && (g += e.dump, n += g));
  e.tag = i, e.dump = "{" + n + "}";
}
function Lc(e, r, t, n) {
  var i = "", o = e.tag, s = Object.keys(t), a, c, d, g, v, p;
  if (e.sortKeys === !0)
    s.sort();
  else if (typeof e.sortKeys == "function")
    s.sort(e.sortKeys);
  else if (e.sortKeys)
    throw new ue("sortKeys must be a boolean or a function");
  for (a = 0, c = s.length; a < c; a += 1)
    p = "", (!n || i !== "") && (p += qt(e, r)), d = s[a], g = t[d], e.replacer && (g = e.replacer.call(t, d, g)), Re(e, r + 1, d, !0, !0, !0) && (v = e.tag !== null && e.tag !== "?" || e.dump && e.dump.length > 1024, v && (e.dump && cr === e.dump.charCodeAt(0) ? p += "?" : p += "? "), p += e.dump, v && (p += qt(e, r)), Re(e, r + 1, g, !0, v) && (e.dump && cr === e.dump.charCodeAt(0) ? p += ":" : p += ": ", p += e.dump, i += p));
  e.tag = o, e.dump = i || "{}";
}
function Fi(e, r, t) {
  var n, i, o, s, a, c;
  for (i = t ? e.explicitTypes : e.implicitTypes, o = 0, s = i.length; o < s; o += 1)
    if (a = i[o], (a.instanceOf || a.predicate) && (!a.instanceOf || typeof r == "object" && r instanceof a.instanceOf) && (!a.predicate || a.predicate(r))) {
      if (t ? a.multi && a.representName ? e.tag = a.representName(r) : e.tag = a.tag : e.tag = "?", a.represent) {
        if (c = e.styleMap[a.tag] || a.defaultStyle, Vo.call(a.represent) === "[object Function]")
          n = a.represent(r, c);
        else if (Ho.call(a.represent, c))
          n = a.represent[c](r, c);
        else
          throw new ue("!<" + a.tag + '> tag resolver accepts not "' + c + '" style');
        e.dump = n;
      }
      return !0;
    }
  return !1;
}
function Re(e, r, t, n, i, o, s) {
  e.tag = null, e.dump = t, Fi(e, t, !1) || Fi(e, t, !0);
  var a = Vo.call(e.dump), c = n, d;
  n && (n = e.flowLevel < 0 || e.flowLevel > r);
  var g = a === "[object Object]" || a === "[object Array]", v, p;
  if (g && (v = e.duplicates.indexOf(t), p = v !== -1), (e.tag !== null && e.tag !== "?" || p || e.indent !== 2 && r > 0) && (i = !1), p && e.usedDuplicates[v])
    e.dump = "*ref_" + v;
  else {
    if (g && p && !e.usedDuplicates[v] && (e.usedDuplicates[v] = !0), a === "[object Object]")
      n && Object.keys(e.dump).length !== 0 ? (Lc(e, r, e.dump, i), p && (e.dump = "&ref_" + v + e.dump)) : (jc(e, r, e.dump), p && (e.dump = "&ref_" + v + " " + e.dump));
    else if (a === "[object Array]")
      n && e.dump.length !== 0 ? (e.noArrayIndent && !s && r > 0 ? Li(e, r - 1, e.dump, i) : Li(e, r, e.dump, i), p && (e.dump = "&ref_" + v + e.dump)) : (Dc(e, r, e.dump), p && (e.dump = "&ref_" + v + " " + e.dump));
    else if (a === "[object String]")
      e.tag !== "?" && Nc(e, e.dump, r, o, c);
    else {
      if (a === "[object Undefined]")
        return !1;
      if (e.skipInvalid) return !1;
      throw new ue("unacceptable kind of an object to dump " + a);
    }
    e.tag !== null && e.tag !== "?" && (d = encodeURI(
      e.tag[0] === "!" ? e.tag.slice(1) : e.tag
    ).replace(/!/g, "%21"), e.tag[0] === "!" ? d = "!" + d : d.slice(0, 18) === "tag:yaml.org,2002:" ? d = "!!" + d.slice(18) : d = "!<" + d + ">", e.dump = d + " " + e.dump);
  }
  return !0;
}
function Fc(e, r) {
  var t = [], n = [], i, o;
  for (Bt(e, t, n), i = 0, o = n.length; i < o; i += 1)
    r.duplicates.push(t[n[i]]);
  r.usedDuplicates = new Array(o);
}
function Bt(e, r, t) {
  var n, i, o;
  if (e !== null && typeof e == "object")
    if (i = r.indexOf(e), i !== -1)
      t.indexOf(i) === -1 && t.push(i);
    else if (r.push(e), Array.isArray(e))
      for (i = 0, o = e.length; i < o; i += 1)
        Bt(e[i], r, t);
    else
      for (n = Object.keys(e), i = 0, o = n.length; i < o; i += 1)
        Bt(e[n[i]], r, t);
}
function Mc(e, r) {
  r = r || {};
  var t = new Rc(r);
  t.noRefs || Fc(e, t);
  var n = e;
  return t.replacer && (n = t.replacer.call({ "": n }, "", n)), Re(t, 0, n, !0, !0) ? t.dump + `
` : "";
}
var qc = Mc, Uc = {
  dump: qc
};
function tn(e, r) {
  return function() {
    throw new Error("Function yaml." + e + " is removed in js-yaml 4. Use yaml." + r + " instead, which is now safe by default.");
  };
}
var Bc = ae, Vc = po, Hc = vo, Kc = $o, zc = So, Gc = Xt, Wc = Bo.load, Yc = Bo.loadAll, Jc = Uc.dump, Qc = ue, Xc = {
  binary: Oo,
  float: Eo,
  map: yo,
  null: _o,
  pairs: To,
  set: No,
  timestamp: Ro,
  bool: wo,
  int: bo,
  merge: ko,
  omap: Co,
  seq: go,
  str: mo
}, Zc = tn("safeLoad", "load"), eu = tn("safeLoadAll", "loadAll"), ru = tn("safeDump", "dump"), er = {
  Type: Bc,
  Schema: Vc,
  FAILSAFE_SCHEMA: Hc,
  JSON_SCHEMA: Kc,
  CORE_SCHEMA: zc,
  DEFAULT_SCHEMA: Gc,
  load: Wc,
  loadAll: Yc,
  dump: Jc,
  YAMLException: Qc,
  types: Xc,
  safeLoad: Zc,
  safeLoadAll: eu,
  safeDump: ru
};
const sr = ".sek.yml";
function tu(e) {
  let r = me(e);
  for (; ; ) {
    const t = me(r, sr);
    if (Me(t)) return t;
    const n = no(r);
    if (n === r) return null;
    r = n;
  }
}
function nn() {
  const e = tu(process.cwd());
  if (!e)
    throw new Error(
      `Could not find ${sr} in any parent directory.
Make sure you are running this command from within a theme that has a .sek.yml file.`
    );
  const r = Xe(e, "utf-8"), t = er.load(r);
  if (!t || typeof t != "object")
    throw new Error(`${sr} is empty or invalid.`);
  if (!t.postTypes)
    throw new Error(`${sr} is missing required key: postTypes`);
  if (!t.sections)
    throw new Error(`${sr} is missing required key: sections`);
  const n = no(e), i = me(n, t.postTypes), o = me(n, t.sections), s = me(import.meta.dirname, "..");
  return { themeRoot: n, postTypesPath: i, sectionsPath: o, pluginDir: s };
}
function es(e) {
  for (let r = 0; r < e.length; r++) {
    const t = e[r];
    if (t.startsWith("--sections="))
      return t.slice(11).split(",").filter(Boolean);
    if (t === "--sections" && r + 1 < e.length)
      return e[r + 1].split(",").filter(Boolean);
  }
  return null;
}
function on(e) {
  return e ? e !== e.toLowerCase() ? `Handle must be lowercase: "${e}"` : /^[a-z0-9]([a-z0-9-]*[a-z0-9])?$/.test(e) ? null : `Handle must contain only lowercase letters, numbers, and hyphens, and cannot start or end with a hyphen: "${e}"` : "Handle cannot be empty.";
}
const nu = `Usage: sek add-section <handle>

Scaffold a new section component (YAML config + Blade template).

Arguments:
  handle    Section handle in kebab-case (e.g. my-hero)`;
function iu(e) {
  return e.split("-").map((r) => r.charAt(0).toUpperCase() + r.slice(1)).join(" ");
}
function ou(e, r, t) {
  const n = me(e, "resources/views");
  return $s(n, r).replace(/[\\/]/g, ".") + "." + t;
}
async function su(e) {
  (e.length === 0 || e.includes("--help")) && (console.log(nu), process.exit(e.includes("--help") ? 0 : 1));
  const r = e[0], t = on(r);
  t && (console.error(`Error: ${t}`), process.exit(1));
  const n = nn(), { themeRoot: i, sectionsPath: o, pluginDir: s } = n, a = me(o, `${r}.yaml`), c = me(o, `${r}.blade.php`);
  Me(a) && (console.error(`Error: ${a} already exists.`), process.exit(1)), Me(c) && (console.error(`Error: ${c} already exists.`), process.exit(1)), Me(o) || to(o, { recursive: !0 });
  const d = iu(r), g = ou(i, o, r), v = {
    label: d,
    handle: r,
    templatePath: g,
    category: "content",
    icon: "layout",
    fields: []
  }, p = me(s, "schemas/section.schema.json"), y = JSON.parse(Xe(p, "utf-8")), w = new Jt({ allErrors: !0, strict: !1 }).compile(y);
  if (!w(v)) {
    console.error("Generated config failed schema validation:");
    for (const m of w.errors)
      console.error(`  ${m.instancePath || "/"}: ${m.message}`);
    process.exit(1);
  }
  const h = er.dump(v, { lineWidth: -1, noRefs: !0 });
  Qr(a, h, "utf-8");
  const l = `<section class="section_${r}">
  <div class="padding-global">
    <div class="container-large">
      <p>${r} section — edit fields in the YAML config</p>
    </div>
  </div>
</section>
`;
  Qr(c, l, "utf-8"), console.log(`Created section "${d}":`), console.log(`  Config: ${a}`), console.log(`  Template: ${c}`);
}
const au = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({
  __proto__: null,
  default: su
}, Symbol.toStringTag, { value: "Module" }));
function rs(e) {
  const r = [];
  return ts(e, r), r.sort((t, n) => t.handle.localeCompare(n.handle)), r;
}
function ts(e, r) {
  let t;
  try {
    t = Es(e, { withFileTypes: !0 });
  } catch {
    return;
  }
  for (const n of t) {
    const i = Ss(e, n.name);
    if (n.isDirectory()) {
      ts(i, r);
      continue;
    }
    if (!(!n.isFile() || !n.name.endsWith(".yaml") && !n.name.endsWith(".yml")))
      try {
        const o = Xe(i, "utf-8"), s = er.load(o);
        s && s.handle && s.label && r.push({ handle: s.handle, label: s.label });
      } catch {
      }
  }
}
const lu = `Usage: sek add-type <name> [--sections handle1,handle2]

Create a new post-type config with selected sections.

Arguments:
  name              Post type name in kebab-case (e.g. landing-page)

Options:
  --sections        Comma-separated section handles (bypasses interactive prompt)
  --help            Show this help message`;
async function cu(e) {
  (e.length === 0 || e.includes("--help")) && (console.log(lu), process.exit(e.includes("--help") ? 0 : 1));
  const r = e[0], t = on(r);
  t && (console.error(`Error: ${t}`), process.exit(1));
  const n = nn(), { postTypesPath: i, sectionsPath: o, pluginDir: s } = n, a = me(i, `${r}.yaml`);
  Me(a) && (console.error(`Error: ${a} already exists. Use "sek edit-type ${r}" instead.`), process.exit(1));
  const c = rs(o);
  c.length === 0 && (console.error('No sections found. Run "sek add-section <handle>" first to create a section.'), process.exit(1));
  let d = es(e);
  if (!d) {
    const { checkbox: h } = await Promise.resolve().then(() => ws);
    d = await h({
      message: "Select sections to include:",
      choices: c.map((l) => ({
        name: `${l.label} (${l.handle})`,
        value: l.handle
      }))
    });
  }
  d.length === 0 && (console.error("No sections selected. Aborting."), process.exit(1));
  const g = { sections: d }, v = me(s, "schemas/post-type.schema.json"), p = JSON.parse(Xe(v, "utf-8")), _ = new Jt({ allErrors: !0, strict: !1 }).compile(p);
  if (!_(g)) {
    console.error("Generated config failed schema validation:");
    for (const h of _.errors)
      console.error(`  ${h.instancePath || "/"}: ${h.message}`);
    process.exit(1);
  }
  Me(i) || to(i, { recursive: !0 });
  const u = er.dump(g, { lineWidth: -1, noRefs: !0 });
  Qr(a, u, "utf-8"), console.log(`Created post-type config "${r}":`), console.log(`  File: ${a}`), console.log(`  Sections: ${d.join(", ")}`);
}
const uu = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({
  __proto__: null,
  default: cu
}, Symbol.toStringTag, { value: "Module" })), fu = `Usage: sek edit-type <name> [--sections handle1,handle2]

Edit an existing post-type config's section selection.

Arguments:
  name              Post type name (e.g. page, landing-page)

Options:
  --sections        Comma-separated section handles (bypasses interactive prompt)
  --help            Show this help message`;
async function du(e) {
  (e.length === 0 || e.includes("--help")) && (console.log(fu), process.exit(e.includes("--help") ? 0 : 1));
  const r = e[0], t = on(r);
  t && (console.error(`Error: ${t}`), process.exit(1));
  const n = nn(), { postTypesPath: i, sectionsPath: o, pluginDir: s } = n, a = me(i, `${r}.yaml`);
  Me(a) || (console.error(`Error: ${a} does not exist. Use "sek add-type ${r}" instead.`), process.exit(1));
  const c = rs(o);
  c.length === 0 && (console.error('No sections found. Run "sek add-section <handle>" first to create a section.'), process.exit(1));
  const d = Xe(a, "utf-8"), g = er.load(d), v = g && g.sections || [];
  let p = es(e);
  if (!p) {
    const { checkbox: $ } = await Promise.resolve().then(() => ws);
    p = await $({
      message: "Select sections to include:",
      choices: c.map((f) => ({
        name: `${f.label} (${f.handle})`,
        value: f.handle,
        checked: v.includes(f.handle)
      }))
    });
  }
  p.length === 0 && (console.error("No sections selected. Aborting."), process.exit(1));
  const y = { ...g, sections: p }, _ = me(s, "schemas/post-type.schema.json"), w = JSON.parse(Xe(_, "utf-8")), h = new Jt({ allErrors: !0, strict: !1 }).compile(w);
  if (!h(y)) {
    console.error("Generated config failed schema validation:");
    for (const $ of h.errors)
      console.error(`  ${$.instancePath || "/"}: ${$.message}`);
    process.exit(1);
  }
  const m = er.dump(y, { lineWidth: -1, noRefs: !0 });
  Qr(a, m, "utf-8"), console.log(`Updated post-type config "${r}":`), console.log(`  File: ${a}`), console.log(`  Sections: ${p.join(", ")}`);
}
const hu = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({
  __proto__: null,
  default: du
}, Symbol.toStringTag, { value: "Module" })), pu = ["add-section", "add-type", "edit-type"], ns = `Usage: sek <command>

Commands:
  add-section   Scaffold a new section component
  add-type      Scaffold a new post type config
  edit-type     Edit an existing post type config

Options:
  --help        Show this help message`, ot = process.argv.slice(2);
(ot.length === 0 || ot.includes("--help")) && (console.log(ns), process.exit(0));
const st = ot[0];
pu.includes(st) || (console.error(`Unknown command: "${st}"
`), console.error(ns), process.exit(1));
try {
  await (await Cs(/* @__PURE__ */ Object.assign({ "./commands/add-section.js": () => Promise.resolve().then(() => au), "./commands/add-type.js": () => Promise.resolve().then(() => uu), "./commands/edit-type.js": () => Promise.resolve().then(() => hu) }), `./commands/${st}.js`, 3)).default(ot.slice(1));
} catch (e) {
  e.code === "ERR_MODULE_NOT_FOUND" && (console.log(`Command "${st}" is not implemented yet.`), process.exit(1)), console.error(`Unexpected error: ${e.message}`), process.exit(2);
}
const Ct = (e, r = []) => (
  // The up key
  e.name === "up" || // Vim keybinding: hjkl keys map to left/down/up/right
  r.includes("vim") && e.name === "k" || // Emacs keybinding: Ctrl+P means "previous" in Emacs navigation conventions
  r.includes("emacs") && e.ctrl && e.name === "p"
), Mi = (e, r = []) => (
  // The down key
  e.name === "down" || // Vim keybinding: hjkl keys map to left/down/up/right
  r.includes("vim") && e.name === "j" || // Emacs keybinding: Ctrl+N means "next" in Emacs navigation conventions
  r.includes("emacs") && e.ctrl && e.name === "n"
), mu = (e) => e.name === "space", gu = (e) => "1234567890".includes(e.name), yu = (e) => e.name === "enter" || e.name === "return";
class vu extends Error {
  name = "AbortPromptError";
  message = "Prompt was aborted";
  constructor(r) {
    super(), this.cause = r?.cause;
  }
}
class _u extends Error {
  name = "CancelPromptError";
  message = "Prompt was canceled";
}
class qi extends Error {
  name = "ExitPromptError";
}
class wu extends Error {
  name = "HookError";
}
class is extends Error {
  name = "ValidationError";
}
const os = new Rs();
function bu(e) {
  return {
    rl: e,
    hooks: [],
    hooksCleanup: [],
    hooksEffect: [],
    index: 0,
    handleChange() {
    }
  };
}
function Eu(e, r) {
  const t = bu(e);
  return os.run(t, () => {
    function n(i) {
      t.handleChange = () => {
        t.index = 0, i();
      }, t.handleChange();
    }
    return r(n);
  });
}
function Ue() {
  const e = os.getStore();
  if (!e)
    throw new wu("[Inquirer] Hook functions can only be called from within a prompt");
  return e;
}
function ss() {
  return Ue().rl;
}
function as(e) {
  const r = (...t) => {
    const n = Ue();
    let i = !1;
    const o = n.handleChange;
    n.handleChange = () => {
      i = !0;
    };
    const s = e(...t);
    return i && o(), n.handleChange = o, s;
  };
  return Kt.bind(r);
}
function sn(e) {
  const r = Ue(), { index: t } = r, n = {
    get() {
      return r.hooks[t];
    },
    set(o) {
      r.hooks[t] = o;
    },
    initialized: t in r.hooks
  }, i = e(n);
  return r.index++, i;
}
function $u() {
  Ue().handleChange();
}
const ar = {
  queue(e) {
    const r = Ue(), { index: t } = r;
    r.hooksEffect.push(() => {
      r.hooksCleanup[t]?.();
      const n = e(ss());
      if (n != null && typeof n != "function")
        throw new is("useEffect return value must be a cleanup function or nothing.");
      r.hooksCleanup[t] = n;
    });
  },
  run() {
    const e = Ue();
    as(() => {
      e.hooksEffect.forEach((r) => {
        r();
      }), e.hooksEffect.length = 0;
    })();
  },
  clearAll() {
    const e = Ue();
    e.hooksCleanup.forEach((r) => {
      r?.();
    }), e.hooksEffect.length = 0, e.hooksCleanup.length = 0;
  }
};
function Fe(e) {
  return sn((r) => {
    const t = Kt.bind(function(o) {
      r.get() !== o && (r.set(o), $u());
    });
    if (r.initialized)
      return [r.get(), t];
    const n = typeof e == "function" ? e() : e;
    return r.set(n), [n, t];
  });
}
function ls(e, r) {
  sn((t) => {
    const n = t.get();
    (!Array.isArray(n) || r.some((o, s) => !Object.is(o, n[s]))) && ar.queue(e), t.set(r);
  });
}
function Su() {
  return be.platform !== "win32" ? be.env.TERM !== "linux" : !!be.env.WT_SESSION || // Windows Terminal
  !!be.env.TERMINUS_SUBLIME || // Terminus (<0.2.27)
  be.env.ConEmuTask === "{cmd::Cmder}" || // ConEmu and cmder
  be.env.TERM_PROGRAM === "Terminus-Sublime" || be.env.TERM_PROGRAM === "vscode" || be.env.TERM === "xterm-256color" || be.env.TERM === "alacritty" || be.env.TERMINAL_EMULATOR === "JetBrains-JediTerm";
}
const cs = {
  circleQuestionMark: "(?)",
  questionMarkPrefix: "(?)",
  square: "█",
  squareDarkShade: "▓",
  squareMediumShade: "▒",
  squareLightShade: "░",
  squareTop: "▀",
  squareBottom: "▄",
  squareLeft: "▌",
  squareRight: "▐",
  squareCenter: "■",
  bullet: "●",
  dot: "․",
  ellipsis: "…",
  pointerSmall: "›",
  triangleUp: "▲",
  triangleUpSmall: "▴",
  triangleDown: "▼",
  triangleDownSmall: "▾",
  triangleLeftSmall: "◂",
  triangleRightSmall: "▸",
  home: "⌂",
  heart: "♥",
  musicNote: "♪",
  musicNoteBeamed: "♫",
  arrowUp: "↑",
  arrowDown: "↓",
  arrowLeft: "←",
  arrowRight: "→",
  arrowLeftRight: "↔",
  arrowUpDown: "↕",
  almostEqual: "≈",
  notEqual: "≠",
  lessOrEqual: "≤",
  greaterOrEqual: "≥",
  identical: "≡",
  infinity: "∞",
  subscriptZero: "₀",
  subscriptOne: "₁",
  subscriptTwo: "₂",
  subscriptThree: "₃",
  subscriptFour: "₄",
  subscriptFive: "₅",
  subscriptSix: "₆",
  subscriptSeven: "₇",
  subscriptEight: "₈",
  subscriptNine: "₉",
  oneHalf: "½",
  oneThird: "⅓",
  oneQuarter: "¼",
  oneFifth: "⅕",
  oneSixth: "⅙",
  oneEighth: "⅛",
  twoThirds: "⅔",
  twoFifths: "⅖",
  threeQuarters: "¾",
  threeFifths: "⅗",
  threeEighths: "⅜",
  fourFifths: "⅘",
  fiveSixths: "⅚",
  fiveEighths: "⅝",
  sevenEighths: "⅞",
  line: "─",
  lineBold: "━",
  lineDouble: "═",
  lineDashed0: "┄",
  lineDashed1: "┅",
  lineDashed2: "┈",
  lineDashed3: "┉",
  lineDashed4: "╌",
  lineDashed5: "╍",
  lineDashed6: "╴",
  lineDashed7: "╶",
  lineDashed8: "╸",
  lineDashed9: "╺",
  lineDashed10: "╼",
  lineDashed11: "╾",
  lineDashed12: "−",
  lineDashed13: "–",
  lineDashed14: "‐",
  lineDashed15: "⁃",
  lineVertical: "│",
  lineVerticalBold: "┃",
  lineVerticalDouble: "║",
  lineVerticalDashed0: "┆",
  lineVerticalDashed1: "┇",
  lineVerticalDashed2: "┊",
  lineVerticalDashed3: "┋",
  lineVerticalDashed4: "╎",
  lineVerticalDashed5: "╏",
  lineVerticalDashed6: "╵",
  lineVerticalDashed7: "╷",
  lineVerticalDashed8: "╹",
  lineVerticalDashed9: "╻",
  lineVerticalDashed10: "╽",
  lineVerticalDashed11: "╿",
  lineDownLeft: "┐",
  lineDownLeftArc: "╮",
  lineDownBoldLeftBold: "┓",
  lineDownBoldLeft: "┒",
  lineDownLeftBold: "┑",
  lineDownDoubleLeftDouble: "╗",
  lineDownDoubleLeft: "╖",
  lineDownLeftDouble: "╕",
  lineDownRight: "┌",
  lineDownRightArc: "╭",
  lineDownBoldRightBold: "┏",
  lineDownBoldRight: "┎",
  lineDownRightBold: "┍",
  lineDownDoubleRightDouble: "╔",
  lineDownDoubleRight: "╓",
  lineDownRightDouble: "╒",
  lineUpLeft: "┘",
  lineUpLeftArc: "╯",
  lineUpBoldLeftBold: "┛",
  lineUpBoldLeft: "┚",
  lineUpLeftBold: "┙",
  lineUpDoubleLeftDouble: "╝",
  lineUpDoubleLeft: "╜",
  lineUpLeftDouble: "╛",
  lineUpRight: "└",
  lineUpRightArc: "╰",
  lineUpBoldRightBold: "┗",
  lineUpBoldRight: "┖",
  lineUpRightBold: "┕",
  lineUpDoubleRightDouble: "╚",
  lineUpDoubleRight: "╙",
  lineUpRightDouble: "╘",
  lineUpDownLeft: "┤",
  lineUpBoldDownBoldLeftBold: "┫",
  lineUpBoldDownBoldLeft: "┨",
  lineUpDownLeftBold: "┥",
  lineUpBoldDownLeftBold: "┩",
  lineUpDownBoldLeftBold: "┪",
  lineUpDownBoldLeft: "┧",
  lineUpBoldDownLeft: "┦",
  lineUpDoubleDownDoubleLeftDouble: "╣",
  lineUpDoubleDownDoubleLeft: "╢",
  lineUpDownLeftDouble: "╡",
  lineUpDownRight: "├",
  lineUpBoldDownBoldRightBold: "┣",
  lineUpBoldDownBoldRight: "┠",
  lineUpDownRightBold: "┝",
  lineUpBoldDownRightBold: "┡",
  lineUpDownBoldRightBold: "┢",
  lineUpDownBoldRight: "┟",
  lineUpBoldDownRight: "┞",
  lineUpDoubleDownDoubleRightDouble: "╠",
  lineUpDoubleDownDoubleRight: "╟",
  lineUpDownRightDouble: "╞",
  lineDownLeftRight: "┬",
  lineDownBoldLeftBoldRightBold: "┳",
  lineDownLeftBoldRightBold: "┯",
  lineDownBoldLeftRight: "┰",
  lineDownBoldLeftBoldRight: "┱",
  lineDownBoldLeftRightBold: "┲",
  lineDownLeftRightBold: "┮",
  lineDownLeftBoldRight: "┭",
  lineDownDoubleLeftDoubleRightDouble: "╦",
  lineDownDoubleLeftRight: "╥",
  lineDownLeftDoubleRightDouble: "╤",
  lineUpLeftRight: "┴",
  lineUpBoldLeftBoldRightBold: "┻",
  lineUpLeftBoldRightBold: "┷",
  lineUpBoldLeftRight: "┸",
  lineUpBoldLeftBoldRight: "┹",
  lineUpBoldLeftRightBold: "┺",
  lineUpLeftRightBold: "┶",
  lineUpLeftBoldRight: "┵",
  lineUpDoubleLeftDoubleRightDouble: "╩",
  lineUpDoubleLeftRight: "╨",
  lineUpLeftDoubleRightDouble: "╧",
  lineUpDownLeftRight: "┼",
  lineUpBoldDownBoldLeftBoldRightBold: "╋",
  lineUpDownBoldLeftBoldRightBold: "╈",
  lineUpBoldDownLeftBoldRightBold: "╇",
  lineUpBoldDownBoldLeftRightBold: "╊",
  lineUpBoldDownBoldLeftBoldRight: "╉",
  lineUpBoldDownLeftRight: "╀",
  lineUpDownBoldLeftRight: "╁",
  lineUpDownLeftBoldRight: "┽",
  lineUpDownLeftRightBold: "┾",
  lineUpBoldDownBoldLeftRight: "╂",
  lineUpDownLeftBoldRightBold: "┿",
  lineUpBoldDownLeftBoldRight: "╃",
  lineUpBoldDownLeftRightBold: "╄",
  lineUpDownBoldLeftBoldRight: "╅",
  lineUpDownBoldLeftRightBold: "╆",
  lineUpDoubleDownDoubleLeftDoubleRightDouble: "╬",
  lineUpDoubleDownDoubleLeftRight: "╫",
  lineUpDownLeftDoubleRightDouble: "╪",
  lineCross: "╳",
  lineBackslash: "╲",
  lineSlash: "╱"
}, Pu = {
  tick: "✔",
  info: "ℹ",
  warning: "⚠",
  cross: "✘",
  squareSmall: "◻",
  squareSmallFilled: "◼",
  circle: "◯",
  circleFilled: "◉",
  circleDotted: "◌",
  circleDouble: "◎",
  circleCircle: "ⓞ",
  circleCross: "ⓧ",
  circlePipe: "Ⓘ",
  radioOn: "◉",
  radioOff: "◯",
  checkboxOn: "☒",
  checkboxOff: "☐",
  checkboxCircleOn: "ⓧ",
  checkboxCircleOff: "Ⓘ",
  pointer: "❯",
  triangleUpOutline: "△",
  triangleLeft: "◀",
  triangleRight: "▶",
  lozenge: "◆",
  lozengeOutline: "◇",
  hamburger: "☰",
  smiley: "㋡",
  mustache: "෴",
  star: "★",
  play: "▶",
  nodejs: "⬢",
  oneSeventh: "⅐",
  oneNinth: "⅑",
  oneTenth: "⅒"
}, Au = {
  tick: "√",
  info: "i",
  warning: "‼",
  cross: "×",
  squareSmall: "□",
  squareSmallFilled: "■",
  circle: "( )",
  circleFilled: "(*)",
  circleDotted: "( )",
  circleDouble: "( )",
  circleCircle: "(○)",
  circleCross: "(×)",
  circlePipe: "(│)",
  radioOn: "(*)",
  radioOff: "( )",
  checkboxOn: "[×]",
  checkboxOff: "[ ]",
  checkboxCircleOn: "(×)",
  checkboxCircleOff: "( )",
  pointer: ">",
  triangleUpOutline: "∆",
  triangleLeft: "◄",
  triangleRight: "►",
  lozenge: "♦",
  lozengeOutline: "◊",
  hamburger: "≡",
  smiley: "☺",
  mustache: "┌─┐",
  star: "✶",
  play: "►",
  nodejs: "♦",
  oneSeventh: "1/7",
  oneNinth: "1/9",
  oneTenth: "1/10"
}, Ru = {
  ...cs,
  ...Pu
}, ku = {
  ...cs,
  ...Au
}, Ou = Su(), Je = Ou ? Ru : ku, Cu = {
  prefix: {
    idle: te("blue", "?"),
    done: te("green", Je.tick)
  },
  spinner: {
    interval: 80,
    frames: ["⠋", "⠙", "⠹", "⠸", "⠼", "⠴", "⠦", "⠧", "⠇", "⠏"].map((e) => te("yellow", e))
  },
  style: {
    answer: (e) => te("cyan", e),
    message: (e) => te("bold", e),
    error: (e) => te("red", `> ${e}`),
    defaultAnswer: (e) => te("dim", `(${e})`),
    help: (e) => te("dim", e),
    highlight: (e) => te("cyan", e),
    key: (e) => te("cyan", te("bold", `<${e}>`))
  }
};
function Ui(e) {
  if (typeof e != "object" || e === null)
    return !1;
  let r = e;
  for (; Object.getPrototypeOf(r) !== null; )
    r = Object.getPrototypeOf(r);
  return Object.getPrototypeOf(e) === r;
}
function us(...e) {
  const r = {};
  for (const t of e)
    for (const [n, i] of Object.entries(t)) {
      const o = r[n];
      r[n] = Ui(o) && Ui(i) ? us(o, i) : i;
    }
  return r;
}
function fs(...e) {
  const r = [
    Cu,
    ...e.filter((t) => t != null)
  ];
  return us(...r);
}
function Tu({ status: e = "idle", theme: r }) {
  const [t, n] = Fe(!1), [i, o] = Fe(0), { prefix: s, spinner: a } = fs(r);
  return ls(() => {
    if (e === "loading") {
      let d, g = -1;
      const v = setTimeout(() => {
        n(!0), d = setInterval(() => {
          g = g + 1, o(g % a.frames.length);
        }, a.interval);
      }, 300);
      return () => {
        clearTimeout(v), clearInterval(d);
      };
    } else
      n(!1);
  }, [e]), t ? a.frames[i] : typeof s == "string" ? s : s[e === "loading" ? "idle" : e] ?? s.idle;
}
function Nu(e, r) {
  return sn((t) => {
    const n = t.get();
    if (!n || n.dependencies.length !== r.length || n.dependencies.some((i, o) => i !== r[o])) {
      const i = e();
      return t.set({ value: i, dependencies: r }), i;
    }
    return n.value;
  });
}
function ds(e) {
  return Fe({ current: e })[0];
}
function Iu(e) {
  const r = ds(e);
  r.current = e, ls((t) => {
    let n = !1;
    const i = as((o, s) => {
      n || r.current(s, t);
    });
    return t.input.on("keypress", i), () => {
      n = !0, t.input.removeListener("keypress", i);
    };
  }, []);
}
var Tt, Bi;
function xu() {
  if (Bi) return Tt;
  Bi = 1, Tt = r;
  function e(t) {
    const n = {
      defaultWidth: 0,
      output: process.stdout,
      tty: Os
    };
    return t ? (Object.keys(n).forEach(function(i) {
      t[i] || (t[i] = n[i]);
    }), t) : n;
  }
  function r(t) {
    const n = e(t);
    if (n.output.getWindowSize)
      return n.output.getWindowSize()[0] || n.defaultWidth;
    if (n.tty.getWindowSize)
      return n.tty.getWindowSize()[1] || n.defaultWidth;
    if (n.output.columns)
      return n.output.columns;
    if (process.env.CLI_WIDTH) {
      const i = parseInt(process.env.CLI_WIDTH, 10);
      if (!isNaN(i) && i !== 0)
        return i;
    }
    return n.defaultWidth;
  }
  return Tt;
}
var Du = xu();
const ju = /* @__PURE__ */ zt(Du), Lu = /* @__PURE__ */ (() => {
  const e = /[\uD800-\uDBFF][\uDC00-\uDFFF]/g;
  return (r) => {
    let t = 0;
    for (e.lastIndex = 0; e.test(r); )
      t += 1;
    return r.length - t;
  };
})(), Fu = (e) => e === 12288 || e >= 65281 && e <= 65376 || e >= 65504 && e <= 65510, Mu = (e) => e === 8987 || e === 9001 || e >= 12272 && e <= 12287 || e >= 12289 && e <= 12350 || e >= 12441 && e <= 12543 || e >= 12549 && e <= 12591 || e >= 12593 && e <= 12686 || e >= 12688 && e <= 12771 || e >= 12783 && e <= 12830 || e >= 12832 && e <= 12871 || e >= 12880 && e <= 19903 || e >= 65040 && e <= 65049 || e >= 65072 && e <= 65106 || e >= 65108 && e <= 65126 || e >= 65128 && e <= 65131 || e >= 127488 && e <= 127490 || e >= 127504 && e <= 127547 || e >= 127552 && e <= 127560 || e >= 131072 && e <= 196605 || e >= 196608 && e <= 262141, qu = /[\u001b\u009b][[()#;?]*(?:[0-9]{1,4}(?:;[0-9]{0,4})*)?[0-9A-ORZcf-nqry=><]|\u001b\]8;[^;]*;.*?(?:\u0007|\u001b\u005c)/y, Uu = /[\x00-\x08\x0A-\x1F\x7F-\x9F]{1,1000}/y, Vi = /(?:(?![\uFF61-\uFF9F\uFF00-\uFFEF])[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Hangul}\p{Script=Tangut}]){1,1000}/yu, Bu = /\t{1,1000}/y, Hi = new RegExp("[\\u{1F1E6}-\\u{1F1FF}]{2}|\\u{1F3F4}[\\u{E0061}-\\u{E007A}]{2}[\\u{E0030}-\\u{E0039}\\u{E0061}-\\u{E007A}]{1,3}\\u{E007F}|(?:\\p{Emoji}\\uFE0F\\u20E3?|\\p{Emoji_Modifier_Base}\\p{Emoji_Modifier}?|\\p{Emoji_Presentation})(?:\\u200D(?:\\p{Emoji_Modifier_Base}\\p{Emoji_Modifier}?|\\p{Emoji_Presentation}|\\p{Emoji}\\uFE0F\\u20E3?))*", "yu"), Vu = /(?:[\x20-\x7E\xA0-\xFF](?!\uFE0F)){1,1000}/y, Hu = new RegExp("\\p{M}+", "gu"), Ku = { limit: 1 / 0, ellipsis: "" }, hs = (e, r = {}, t = {}) => {
  const n = r.limit ?? 1 / 0, i = r.ellipsis ?? "", o = r?.ellipsisWidth ?? (i ? hs(i, Ku, t).width : 0), s = 0, a = t.controlWidth ?? 0, c = t.tabWidth ?? 8, d = t.emojiWidth ?? 2, g = 2, v = t.regularWidth ?? 1, p = t.wideWidth ?? g, y = [
    [Vu, v],
    [qu, s],
    [Uu, a],
    [Bu, c],
    [Hi, d],
    [Vi, p]
  ];
  let _ = 0, w = 0, u = e.length, h = 0, l = !1, m = u, $ = Math.max(0, n - o), f = 0, E = 0, S = 0, C = 0;
  e: for (; ; ) {
    if (E > f || w >= u && w > _) {
      const T = e.slice(f, E) || e.slice(_, w);
      h = 0;
      for (const D of T.replaceAll(Hu, "")) {
        const j = D.codePointAt(0) || 0;
        if (Fu(j) ? C = g : Mu(j) ? C = p : C = v, S + C > $ && (m = Math.min(m, Math.max(f, _) + h)), S + C > n) {
          l = !0;
          break e;
        }
        h += D.length, S += C;
      }
      f = E = 0;
    }
    if (w >= u)
      break e;
    for (let T = 0, D = y.length; T < D; T++) {
      const [j, q] = y[T];
      if (j.lastIndex = w, j.test(e)) {
        if (h = j === Vi ? Lu(e.slice(w, j.lastIndex)) : j === Hi ? 1 : j.lastIndex - w, C = h * q, S + C > $ && (m = Math.min(m, w + Math.floor(($ - S) / q))), S + C > n) {
          l = !0;
          break e;
        }
        S += C, f = _, E = w, w = _ = j.lastIndex;
        continue e;
      }
    }
    w += 1;
  }
  return {
    width: l ? $ : S,
    index: l ? m : u,
    truncated: l,
    ellipsed: l && n >= o
  };
}, zu = {
  limit: 1 / 0,
  ellipsis: "",
  ellipsisWidth: 0
}, Ce = (e, r = {}) => hs(e, zu, r).width, ht = "\x1B", ps = "", Gu = 39, an = "\x07", ms = "[", Wu = "]", gs = "m", ln = `${Wu}8;;`, Ki = new RegExp(`(?:\\${ms}(?<code>\\d+)m|\\${ln}(?<uri>.*)${an})`, "y"), zi = (e) => {
  if (e >= 30 && e <= 37 || e >= 90 && e <= 97)
    return 39;
  if (e >= 40 && e <= 47 || e >= 100 && e <= 107)
    return 49;
  if (e === 1 || e === 2)
    return 22;
  if (e === 3)
    return 23;
  if (e === 4)
    return 24;
  if (e === 7)
    return 27;
  if (e === 8)
    return 28;
  if (e === 9)
    return 29;
  if (e === 0)
    return 0;
}, Gi = (e) => `${ht}${ms}${e}${gs}`, Wi = (e) => `${ht}${ln}${e}${an}`, Nt = (e, r, t) => {
  const n = r[Symbol.iterator]();
  let i = !1, o = !1, s = e.at(-1), a = s === void 0 ? 0 : Ce(s), c = n.next(), d = n.next(), g = 0;
  for (; !c.done; ) {
    const v = c.value, p = Ce(v);
    a + p <= t ? e[e.length - 1] += v : (e.push(v), a = 0), (v === ht || v === ps) && (i = !0, o = r.startsWith(ln, g + 1)), i ? o ? v === an && (i = !1, o = !1) : v === gs && (i = !1) : (a += p, a === t && !d.done && (e.push(""), a = 0)), c = d, d = n.next(), g += v.length;
  }
  s = e.at(-1), !a && s !== void 0 && s.length && e.length > 1 && (e[e.length - 2] += e.pop());
}, Yu = (e) => {
  const r = e.split(" ");
  let t = r.length;
  for (; t && !Ce(r[t - 1]); )
    t--;
  return t === r.length ? e : r.slice(0, t).join(" ") + r.slice(t).join("");
}, Ju = (e, r, t = {}) => {
  if (t.trim !== !1 && e.trim() === "")
    return "";
  let n = "", i, o;
  const s = e.split(" ");
  let a = [""], c = 0;
  for (let v = 0; v < s.length; v++) {
    const p = s[v];
    if (t.trim !== !1) {
      const _ = a.at(-1) ?? "", w = _.trimStart();
      _.length !== w.length && (a[a.length - 1] = w, c = Ce(w));
    }
    v !== 0 && (c >= r && (t.wordWrap === !1 || t.trim === !1) && (a.push(""), c = 0), (c || t.trim === !1) && (a[a.length - 1] += " ", c++));
    const y = Ce(p);
    if (t.hard && y > r) {
      const _ = r - c, w = 1 + Math.floor((y - _ - 1) / r);
      Math.floor((y - 1) / r) < w && a.push(""), Nt(a, p, r), c = Ce(a.at(-1) ?? "");
      continue;
    }
    if (c + y > r && c && y) {
      if (t.wordWrap === !1 && c < r) {
        Nt(a, p, r), c = Ce(a.at(-1) ?? "");
        continue;
      }
      a.push(""), c = 0;
    }
    if (c + y > r && t.wordWrap === !1) {
      Nt(a, p, r), c = Ce(a.at(-1) ?? "");
      continue;
    }
    a[a.length - 1] += p, c += y;
  }
  t.trim !== !1 && (a = a.map((v) => Yu(v)));
  const d = a.join(`
`);
  let g = !1;
  for (let v = 0; v < d.length; v++) {
    const p = d[v];
    if (n += p, g)
      g = !1;
    else if (g = p >= "\uD800" && p <= "\uDBFF", g)
      continue;
    if (p === ht || p === ps) {
      Ki.lastIndex = v + 1;
      const _ = Ki.exec(d)?.groups;
      if (_?.code !== void 0) {
        const w = Number.parseFloat(_.code);
        i = w === Gu ? void 0 : w;
      } else _?.uri !== void 0 && (o = _.uri.length === 0 ? void 0 : _.uri);
    }
    if (d[v + 1] === `
`) {
      o && (n += Wi(""));
      const y = i ? zi(i) : void 0;
      i && y && (n += Gi(y));
    } else p === `
` && (i && zi(i) && (n += Gi(i)), o && (n += Wi(o)));
  }
  return n;
}, Qu = /\r?\n/;
function Xu(e, r, t) {
  return String(e).normalize().split(Qu).map((n) => Ju(n, r, t)).join(`
`);
}
function Vt(e, r) {
  return e.split(`
`).flatMap((t) => Xu(t, r, { trim: !1, hard: !0 }).split(`
`).map((n) => n.trimEnd())).join(`
`);
}
function ys() {
  return ju({ defaultWidth: 80, output: ss().output });
}
function Zu({ active: e, renderedItems: r, pageSize: t, loop: n }) {
  const i = ds({
    lastPointer: e,
    lastActive: void 0
  }), { lastPointer: o, lastActive: s } = i.current, a = Math.floor(t / 2), c = r.reduce((v, p) => v + p.length, 0), d = r.slice(0, e).reduce((v, p) => v + p.length, 0);
  let g = d;
  if (c > t)
    if (n)
      g = o, // First render, skip this logic.
      s != null && // Only move the pointer down when the user moves down.
      s < e && // Check user didn't move up across page boundary.
      e - s < t && (g = Math.min(
        // Furthest allowed position for the pointer is the middle of the list
        a,
        Math.abs(e - s) === 1 ? Math.min(
          // Move the pointer at most the height of the last active item.
          o + (r[s]?.length ?? 0),
          // If the user moved by one item, move the pointer to the natural position of the active item as
          // long as it doesn't move the cursor up.
          Math.max(d, o)
        ) : (
          // Otherwise, move the pointer down by the difference between the active and last active item.
          o + e - s
        )
      ));
    else {
      const v = r.slice(e).reduce((p, y) => p + y.length, 0);
      g = v < t - a ? (
        // If the active item is near the end of the list, progressively move the cursor towards the end.
        t - v
      ) : (
        // Otherwise, progressively move the pointer to the middle of the list.
        Math.min(d, a)
      );
    }
  return i.current.lastPointer = g, i.current.lastActive = e, g;
}
function ef({ items: e, active: r, renderItem: t, pageSize: n, loop: i = !0 }) {
  const o = ys(), s = (h) => (h % e.length + e.length) % e.length, a = e.map((h, l) => h == null ? [] : Vt(t({ item: h, index: l, isActive: l === r }), o).split(`
`)), c = a.reduce((h, l) => h + l.length, 0), d = (h) => a[h] ?? [], g = Zu({ active: r, renderedItems: a, pageSize: n, loop: i }), v = d(r).slice(0, n), p = g + v.length <= n ? g : n - v.length, y = Array.from({ length: n });
  y.splice(p, v.length, ...v);
  const _ = /* @__PURE__ */ new Set([r]);
  let w = p + v.length, u = s(r + 1);
  for (; w < n && !_.has(u) && (i && c > n ? u !== r : u > r); ) {
    const l = d(u).slice(0, n - w);
    y.splice(w, l.length, ...l), _.add(u), w += l.length, u = s(u + 1);
  }
  for (w = p - 1, u = s(r - 1); w >= 0 && !_.has(u) && (i && c > n ? u !== r : u < r); ) {
    const h = d(u), l = h.slice(Math.max(0, h.length - w - 1));
    y.splice(w - l.length + 1, l.length, ...l), _.add(u), w -= l.length, u = s(u - 1);
  }
  return y.filter((h) => typeof h == "string").join(`
`);
}
var It, Yi;
function rf() {
  if (Yi) return It;
  Yi = 1;
  const e = ks;
  class r extends e {
    #t = null;
    constructor(n = {}) {
      super(n), this.writable = this.readable = !0, this.muted = !1, this.on("pipe", this._onpipe), this.replace = n.replace, this._prompt = n.prompt || null, this._hadControl = !1;
    }
    #r(n, i) {
      return this._dest ? this._dest[n] : this._src ? this._src[n] : i;
    }
    #e(n, ...i) {
      typeof this._dest?.[n] == "function" && this._dest[n](...i), typeof this._src?.[n] == "function" && this._src[n](...i);
    }
    get isTTY() {
      return this.#t !== null ? this.#t : this.#r("isTTY", !1);
    }
    // basically just get replace the getter/setter with a regular value
    set isTTY(n) {
      this.#t = n;
    }
    get rows() {
      return this.#r("rows");
    }
    get columns() {
      return this.#r("columns");
    }
    mute() {
      this.muted = !0;
    }
    unmute() {
      this.muted = !1;
    }
    _onpipe(n) {
      this._src = n;
    }
    pipe(n, i) {
      return this._dest = n, super.pipe(n, i);
    }
    pause() {
      if (this._src)
        return this._src.pause();
    }
    resume() {
      if (this._src)
        return this._src.resume();
    }
    write(n) {
      if (this.muted) {
        if (!this.replace)
          return !0;
        if (n.match(/^\u001b/))
          return n.indexOf(this._prompt) === 0 && (n = n.slice(this._prompt.length), n = n.replace(/./g, this.replace), n = this._prompt + n), this._hadControl = !0, this.emit("data", n);
        this._prompt && this._hadControl && n.indexOf(this._prompt) === 0 && (this._hadControl = !1, this.emit("data", this._prompt), n = n.slice(this._prompt.length)), n = n.toString().replace(/./g, this.replace);
      }
      this.emit("data", n);
    }
    end(n) {
      this.muted && (n && this.replace ? n = n.toString().replace(/./g, this.replace) : n = null), n && this.emit("data", n), this.emit("end");
    }
    destroy(...n) {
      return this.#e("destroy", ...n);
    }
    destroySoon(...n) {
      return this.#e("destroySoon", ...n);
    }
    close(...n) {
      return this.#e("close", ...n);
    }
  }
  return It = r, It;
}
var tf = rf();
const nf = /* @__PURE__ */ zt(tf), Qe = [];
Qe.push("SIGHUP", "SIGINT", "SIGTERM");
process.platform !== "win32" && Qe.push(
  "SIGALRM",
  "SIGABRT",
  "SIGVTALRM",
  "SIGXCPU",
  "SIGXFSZ",
  "SIGUSR2",
  "SIGTRAP",
  "SIGSYS",
  "SIGQUIT",
  "SIGIOT"
  // should detect profiler and enable/disable accordingly.
  // see #21
  // 'SIGPROF'
);
process.platform === "linux" && Qe.push("SIGIO", "SIGPOLL", "SIGPWR", "SIGSTKFLT");
const Jr = (e) => !!e && typeof e == "object" && typeof e.removeListener == "function" && typeof e.emit == "function" && typeof e.reallyExit == "function" && typeof e.listeners == "function" && typeof e.kill == "function" && typeof e.pid == "number" && typeof e.on == "function", xt = /* @__PURE__ */ Symbol.for("signal-exit emitter"), Dt = globalThis, of = Object.defineProperty.bind(Object);
class sf {
  emitted = {
    afterExit: !1,
    exit: !1
  };
  listeners = {
    afterExit: [],
    exit: []
  };
  count = 0;
  id = Math.random();
  constructor() {
    if (Dt[xt])
      return Dt[xt];
    of(Dt, xt, {
      value: this,
      writable: !1,
      enumerable: !1,
      configurable: !1
    });
  }
  on(r, t) {
    this.listeners[r].push(t);
  }
  removeListener(r, t) {
    const n = this.listeners[r], i = n.indexOf(t);
    i !== -1 && (i === 0 && n.length === 1 ? n.length = 0 : n.splice(i, 1));
  }
  emit(r, t, n) {
    if (this.emitted[r])
      return !1;
    this.emitted[r] = !0;
    let i = !1;
    for (const o of this.listeners[r])
      i = o(t, n) === !0 || i;
    return r === "exit" && (i = this.emit("afterExit", t, n) || i), i;
  }
}
class vs {
}
const af = (e) => ({
  onExit(r, t) {
    return e.onExit(r, t);
  },
  load() {
    return e.load();
  },
  unload() {
    return e.unload();
  }
});
class lf extends vs {
  onExit() {
    return () => {
    };
  }
  load() {
  }
  unload() {
  }
}
class cf extends vs {
  // "SIGHUP" throws an `ENOSYS` error on Windows,
  // so use a supported signal instead
  /* c8 ignore start */
  #t = Ht.platform === "win32" ? "SIGINT" : "SIGHUP";
  /* c8 ignore stop */
  #r = new sf();
  #e;
  #o;
  #s;
  #i = {};
  #n = !1;
  constructor(r) {
    super(), this.#e = r, this.#i = {};
    for (const t of Qe)
      this.#i[t] = () => {
        const n = this.#e.listeners(t);
        let { count: i } = this.#r;
        const o = r;
        if (typeof o.__signal_exit_emitter__ == "object" && typeof o.__signal_exit_emitter__.count == "number" && (i += o.__signal_exit_emitter__.count), n.length === i) {
          this.unload();
          const s = this.#r.emit("exit", null, t), a = t === "SIGHUP" ? this.#t : t;
          s || r.kill(r.pid, a);
        }
      };
    this.#s = r.reallyExit, this.#o = r.emit;
  }
  onExit(r, t) {
    if (!Jr(this.#e))
      return () => {
      };
    this.#n === !1 && this.load();
    const n = t?.alwaysLast ? "afterExit" : "exit";
    return this.#r.on(n, r), () => {
      this.#r.removeListener(n, r), this.#r.listeners.exit.length === 0 && this.#r.listeners.afterExit.length === 0 && this.unload();
    };
  }
  load() {
    if (!this.#n) {
      this.#n = !0, this.#r.count += 1;
      for (const r of Qe)
        try {
          const t = this.#i[r];
          t && this.#e.on(r, t);
        } catch {
        }
      this.#e.emit = (r, ...t) => this.#l(r, ...t), this.#e.reallyExit = (r) => this.#a(r);
    }
  }
  unload() {
    this.#n && (this.#n = !1, Qe.forEach((r) => {
      const t = this.#i[r];
      if (!t)
        throw new Error("Listener not defined for signal: " + r);
      try {
        this.#e.removeListener(r, t);
      } catch {
      }
    }), this.#e.emit = this.#o, this.#e.reallyExit = this.#s, this.#r.count -= 1);
  }
  #a(r) {
    return Jr(this.#e) ? (this.#e.exitCode = r || 0, this.#r.emit("exit", this.#e.exitCode, null), this.#s.call(this.#e, this.#e.exitCode)) : 0;
  }
  #l(r, ...t) {
    const n = this.#o;
    if (r === "exit" && Jr(this.#e)) {
      typeof t[0] == "number" && (this.#e.exitCode = t[0]);
      const i = n.call(this.#e, r, ...t);
      return this.#r.emit("exit", this.#e.exitCode, null), i;
    } else
      return n.call(this.#e, r, ...t);
  }
}
const Ht = globalThis.process, {
  /**
   * Called when the process is exiting, whether via signal, explicit
   * exit, or running out of stuff to do.
   *
   * If the global process object is not suitable for instrumentation,
   * then this will be a no-op.
   *
   * Returns a function that may be used to unload signal-exit.
   */
  onExit: uf
} = af(Jr(Ht) ? new cf(Ht) : new lf()), Be = "\x1B[", ff = Be + "G", df = Be + "?25l", hf = Be + "?25h", _s = (e = 1) => e > 0 ? `${Be}${e}A` : "", Ji = (e = 1) => e > 0 ? `${Be}${e}B` : "", Qi = (e, r) => `${Be}${e + 1}G`, Xi = Be + "2K", Zi = (e) => e > 0 ? (Xi + _s(1)).repeat(e - 1) + Xi + ff : "", eo = (e) => e.split(`
`).length, pf = (e) => e.split(`
`).pop() ?? "";
class mf {
  // These variables are keeping information to allow correct prompt re-rendering
  height = 0;
  extraLinesUnderPrompt = 0;
  cursorPos;
  rl;
  constructor(r) {
    this.rl = r, this.cursorPos = r.getCursorPos();
  }
  write(r) {
    this.rl.output.unmute(), this.rl.output.write(r), this.rl.output.mute();
  }
  render(r, t = "") {
    const n = pf(r), i = Ps(n);
    let o = i;
    this.rl.line.length > 0 && (o = o.slice(0, -this.rl.line.length)), this.rl.setPrompt(o), this.cursorPos = this.rl.getCursorPos();
    const s = ys();
    r = Vt(r, s), t = Vt(t, s), i.length % s === 0 && (r += `
`);
    let a = r + (t ? `
` + t : "");
    const d = Math.floor(i.length / s) - this.cursorPos.rows + (t ? eo(t) : 0);
    d > 0 && (a += _s(d)), a += Qi(this.cursorPos.cols), this.write(Ji(this.extraLinesUnderPrompt) + Zi(this.height) + a), this.extraLinesUnderPrompt = d, this.height = eo(a);
  }
  checkCursorPos() {
    const r = this.rl.getCursorPos();
    r.cols !== this.cursorPos.cols && (this.write(Qi(r.cols)), this.cursorPos = r);
  }
  done({ clearContent: r }) {
    this.rl.setPrompt("");
    let t = Ji(this.extraLinesUnderPrompt);
    t += r ? Zi(this.height) : `
`, t += hf, this.write(t), this.rl.close();
  }
}
class gf extends Promise {
  // Available starting from Node 22
  // https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Promise/withResolvers
  static withResolver() {
    let r, t;
    return { promise: new Promise((i, o) => {
      r = i, t = o;
    }), resolve: r, reject: t };
  }
}
const yf = globalThis.setImmediate;
function vf() {
  const e = Error.prepareStackTrace;
  let r = [];
  try {
    Error.prepareStackTrace = (t, n) => {
      const i = n.slice(1);
      return r = i, i;
    }, new Error().stack;
  } catch {
    return r;
  }
  return Error.prepareStackTrace = e, r;
}
function _f(e) {
  const r = vf();
  return (n, i = {}) => {
    const { input: o = process.stdin, signal: s } = i, a = /* @__PURE__ */ new Set(), c = new nf();
    c.pipe(i.output ?? process.stdout), c.mute();
    const d = As.createInterface({
      terminal: !0,
      input: o,
      output: c
    }), g = new mf(d), { promise: v, resolve: p, reject: y } = gf.withResolver(), _ = () => y(new _u());
    if (s) {
      const u = () => y(new vu({ cause: s.reason }));
      if (s.aborted)
        return u(), Object.assign(v, { cancel: _ });
      s.addEventListener("abort", u), a.add(() => s.removeEventListener("abort", u));
    }
    a.add(uf((u, h) => {
      y(new qi(`User force closed the prompt with ${u} ${h}`));
    }));
    const w = () => y(new qi("User force closed the prompt with SIGINT"));
    return d.on("SIGINT", w), a.add(() => d.removeListener("SIGINT", w)), Eu(d, (u) => {
      const h = Kt.bind(() => ar.clearAll());
      d.on("close", h), a.add(() => d.removeListener("close", h));
      const l = () => {
        const m = () => g.checkCursorPos();
        d.input.on("keypress", m), a.add(() => d.input.removeListener("keypress", m)), u(() => {
          try {
            const $ = e(n, (S) => {
              setImmediate(() => p(S));
            });
            if ($ === void 0) {
              const S = r[1]?.getFileName();
              throw new Error(`Prompt functions must return a string.
    at ${S}`);
            }
            const [f, E] = typeof $ == "string" ? [$] : $;
            g.render(f, E), ar.run();
          } catch ($) {
            y($);
          }
        });
      };
      return "readableFlowing" in o ? yf(l) : l(), Object.assign(v.then((m) => (ar.clearAll(), m), (m) => {
        throw ar.clearAll(), m;
      }).finally(() => {
        a.forEach((m) => m()), g.done({ clearContent: !!i.clearPromptOnDone }), c.end();
      }).then(() => v), { cancel: _ });
    });
  };
}
class Ne {
  separator = te("dim", Array.from({ length: 15 }).join(Je.line));
  type = "separator";
  constructor(r) {
    r && (this.separator = r);
  }
  static isSeparator(r) {
    return !!(r && typeof r == "object" && "type" in r && r.type === "separator");
  }
}
const wf = {
  icon: {
    checked: te("green", Je.circleFilled),
    unchecked: Je.circle,
    cursor: Je.pointer,
    disabledChecked: te("green", Je.circleDouble),
    disabledUnchecked: "-"
  },
  style: {
    disabled: (e) => te("dim", e),
    renderSelectedChoices: (e) => e.map((r) => r.short).join(", "),
    description: (e) => te("cyan", e),
    keysHelpTip: (e) => e.map(([r, t]) => `${te("bold", r)} ${te("dim", t)}`).join(te("dim", " • "))
  },
  i18n: { disabledError: "This option is disabled and cannot be toggled." },
  keybindings: []
};
function at(e) {
  return !Ne.isSeparator(e) && !e.disabled;
}
function jt(e) {
  return !Ne.isSeparator(e);
}
function ro(e) {
  return !Ne.isSeparator(e) && e.checked;
}
function Lt(e) {
  return at(e) ? { ...e, checked: !e.checked } : e;
}
function bf(e) {
  return function(r) {
    return at(r) ? { ...r, checked: e } : r;
  };
}
function Ef(e) {
  return e.map((r) => {
    if (Ne.isSeparator(r))
      return r;
    if (typeof r == "string")
      return {
        value: r,
        name: r,
        short: r,
        checkedName: r,
        disabled: !1,
        checked: !1
      };
    const t = r.name ?? String(r.value), n = {
      value: r.value,
      name: t,
      short: r.short ?? t,
      checkedName: r.checkedName ?? t,
      disabled: r.disabled ?? !1,
      checked: r.checked ?? !1
    };
    return r.description && (n.description = r.description), n;
  });
}
const $f = _f((e, r) => {
  const { pageSize: t = 7, loop: n = !0, required: i, validate: o = () => !0 } = e, s = { all: "a", invert: "i", ...e.shortcuts }, a = fs(wf, e.theme), { keybindings: c } = a, [d, g] = Fe("idle"), v = Tu({ status: d, theme: a }), [p, y] = Fe(Ef(e.choices)), _ = Nu(() => {
    const T = p.findIndex(jt), D = p.findLastIndex(jt);
    if (T === -1)
      throw new is("[checkbox prompt] No selectable choices. All choices are disabled.");
    return { first: T, last: D };
  }, [p]), [w, u] = Fe(_.first), [h, l] = Fe();
  Iu(async (T) => {
    if (yu(T)) {
      const D = p.filter(ro), j = await o([...D]);
      i && !D.length ? l("At least one choice must be selected") : j === !0 ? (g("done"), r(D.map((q) => q.value))) : l(j || "You must select a valid value");
    } else if (Ct(T, c) || Mi(T, c)) {
      if (h && l(void 0), n || Ct(T, c) && w !== _.first || Mi(T, c) && w !== _.last) {
        const D = Ct(T, c) ? -1 : 1;
        let j = w;
        do
          j = (j + D + p.length) % p.length;
        while (!jt(p[j]));
        u(j);
      }
    } else if (mu(T)) {
      const D = p[w];
      D && !Ne.isSeparator(D) && (D.disabled ? l(a.i18n.disabledError) : (l(void 0), y(p.map((j, q) => q === w ? Lt(j) : j))));
    } else if (T.name === s.all) {
      const D = p.some((j) => at(j) && !j.checked);
      y(p.map(bf(D)));
    } else if (T.name === s.invert)
      y(p.map(Lt));
    else if (gu(T)) {
      const D = Number(T.name) - 1;
      let j = -1;
      const q = p.findIndex((K) => Ne.isSeparator(K) ? !1 : (j++, j === D)), H = p[q];
      H && at(H) && (u(q), y(p.map((K, ee) => ee === q ? Lt(K) : K)));
    }
  });
  const m = a.style.message(e.message, d);
  let $;
  const f = ef({
    items: p,
    active: w,
    renderItem({ item: T, isActive: D }) {
      if (Ne.isSeparator(T))
        return ` ${T.separator}`;
      const j = D ? a.icon.cursor : " ";
      if (T.disabled) {
        const ee = typeof T.disabled == "string" ? T.disabled : "(disabled)", ge = T.checked ? a.icon.disabledChecked : a.icon.disabledUnchecked;
        return a.style.disabled(`${j}${ge} ${T.name} ${ee}`);
      }
      D && ($ = T.description);
      const q = T.checked ? a.icon.checked : a.icon.unchecked, H = T.checked ? T.checkedName : T.name;
      return (D ? a.style.highlight : (ee) => ee)(`${j}${q} ${H}`);
    },
    pageSize: t,
    loop: n
  });
  if (d === "done") {
    const T = p.filter(ro), D = a.style.answer(a.style.renderSelectedChoices(T, p));
    return [v, m, D].filter(Boolean).join(" ");
  }
  const E = [
    ["↑↓", "navigate"],
    ["space", "select"]
  ];
  s.all && E.push([s.all, "all"]), s.invert && E.push([s.invert, "invert"]), E.push(["⏎", "submit"]);
  const S = a.style.keysHelpTip(E);
  return `${[
    [v, m].filter(Boolean).join(" "),
    f,
    " ",
    $ ? a.style.description($) : "",
    h ? a.style.error(h) : "",
    S
  ].filter(Boolean).join(`
`).trimEnd()}${df}`;
}), ws = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({
  __proto__: null,
  Separator: Ne,
  checkbox: $f
}, Symbol.toStringTag, { value: "Module" }));
