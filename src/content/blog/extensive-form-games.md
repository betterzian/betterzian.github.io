---
title: "Extensive Form Games（扩展式博弈）"
date: 2024-10-01
description: "Notes on game trees, sequential decision making, backward induction, and subgame perfect equilibria."
category: "理论基础"
subcategory: "博弈论"
series: "Game Theory"
lang: "en"
tags:
  - "Subgame Perfect"
  - "Backward Induction"
  - "Game Tree"
---

> **Overview**: Formal tree representation of sequential multi-agent decision making, conversion from extensive to normal form, why non-credible threats survive standard Nash equilibrium, Kuhn's equivalence theorem, and solving finite-horizon games via subgame perfect equilibrium and backward induction.

---

## 1. Sequential Decision Making and Information Sets

An **extensive-form game** models multi-agent sequential decision making (possibly with simultaneous moves at some stages) and is represented as a **game tree**:

- **Perfect information**: Every previous action is observed when a player moves (every information set is a singleton).
- **Imperfect information**: An **information set** may group multiple decision nodes that the moving player cannot distinguish, and some players may move simultaneously at stage $k$.

---

## 2. Extensive-Form Games with Perfect Information

In a perfect-information extensive-form game, players observe all prior moves, do not move simultaneously, and a **(pure) strategy** for player $i$ maps every decision node of player $i$ to an available action.

### 1. Formal Game Model

- **Players**: $N = \{1, \dots, I\}$.
- **Histories ($H$)**: A set of finite or infinite action sequences:
  - $h^0 = \emptyset$ (initial history)
  - $a^0 = (a_1^0, \dots, a_I^0)$ (stage-$0$ action profile)
  - $h^1 = a^0$ (history after stage $0$)
  - $\cdots$
  - $h^{k+1} = (a^0, a^1, \dots, a^k)$ (history after stage $k$)
- **Finite horizon**: If the game has $(K + 1)$ stages, let $H^k = \{h^k\}$ be all stage-$k$ histories.
- **Terminal histories ($Z$)**: $Z = H^{K+1}$ is the set of leaf nodes of the game tree.
- **All histories ($H$)**: $H = \bigcup_{k=0}^{K+1} H^k$ spans the initial history through terminal leaves.
- **Pure strategy**: A contingency plan for every non-terminal history $h^k$. Let $S_i(H^k) = \bigcup_{h^k \in H^k} S_i(h^k)$ and $s_i^k : H^k \to S_i(H^k)$ with $s_i^k(h^k) \in S_i(h^k)$. Player $i$'s pure strategy is $s_i = \{s_i^k\}_{k=0}^K$, inducing the realized path $a^0 = s^0(h^0)$, $a^1 = s^1(a^0)$, $a^2 = s^2(a^0, a^1)$, and so on.
- **Payoff**: $u_i : Z \to \mathbb{R}$ (i.e., $u_i : H^{K+1} \to \mathbb{R}$).

### 2. Conversion from Extensive to Normal Form & Non-Credible Threats

![image-extensive1](/images/posts/image-extensive1.png)

![image-extensive2](/images/posts/image-extensive2.png)

Converting the entry-deterrence game tree above into normal form yields two Nash equilibria: `(In, A)` and `(Out, F)`. However, once the Entrant chooses `In`, a rational Incumbent strictly prefers `A` over `F`—so `(Out, F)` is sustained solely by a **non-credible threat**. Eliminating non-credible threats motivates **subgame perfect equilibrium**.

### 3. Kuhn's Theorem

**In every finite extensive-form game with perfect recall (including perfect-information games as a special case), every mixed strategy is realization-equivalent—and therefore payoff-equivalent—to a behavioral strategy (and vice versa).**

### 4. Subgame Perfect (Nash) Equilibrium & Backward Induction

- **Subgame Perfect Equilibrium (SPE)**: Refines Nash equilibrium for extensive-form games by requiring each player's strategy to remain optimal not only from the root, but after **every** history (in every subgame).
- **Backward Induction（逆向归纳法）**: Solves finite-horizon perfect-information games bottom-up from terminal leaves—once outcomes at a node's children are known, pick the best action for the moving player at that node.
- **Tie-breaking caveat**: When multiple actions yield the same maximum payoff at a node, different tie-breaking rules can induce different subgame perfect equilibria.

![image-extensive3](/images/posts/image-extensive3.png)

---

## Quick Self-Check

1. **Why can a normal-form Nash equilibrium fail to be reasonable in an extensive-form game?** It can rely on **non-credible threats** off the equilibrium path (like `(Out, F)` in the entry game) that a rational player would never carry out if that subgame were actually reached.
2. **What does Kuhn's Theorem guarantee under perfect recall?** In any finite extensive-form game with perfect recall, mixed strategies (randomizing over complete pure contingency plans) and behavioral strategies (randomizing locally at each information set) are realization- and payoff-equivalent.
3. **How are subgame perfect equilibria found in finite-horizon perfect-information games?** By **backward induction** from the leaves upward, noting that payoff ties can produce multiple distinct SPEs.
