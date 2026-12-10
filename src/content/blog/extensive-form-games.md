---
title: "Extensive Form Games（扩展式博弈）"
date: 2024-10-01
description: "Notes on game trees, sequential decision making, backward induction, and subgame perfect equilibria."
series: "Game Theory"
lang: "en"
tags:
  - "Game Theory"
  - "Subgame Perfect"
---

including: Extensive Form Games

Extensive Form Games （扩展形式博弈）
======

***Def:*** Multi-agent sequential decision making — players make decisions sequentially (possibly with simultaneous moves at some stages).

- In a **perfect-information** extensive-form game, all previous actions are observed when a player moves.
- In general extensive-form games (with **imperfect information**), an **information set** may contain multiple decision nodes that the moving player cannot distinguish, and some players may move simultaneously at a stage $k$.

Extensive form games can be represented as a game tree.

## Extensive Form games with perfect information

- **perfect information**: When moving, each player is aware of all previous moves (every information set is a singleton).

- Players do not move simultaneously.

- A (pure) strategy for player $i$ is a mapping from player $i$'s decision nodes to available actions.

### game model

- A set of players, $N=\{1,\dots,I\}$

- Histories: A set $H$ of sequences which can be finite or infinite.

  $h^0=\emptyset$                                    initial history

  $a^0=(a_1^0,\dots,a_I^0)$                 stage 0 action profile

  $h^1=a^0$                                  history after stage 0

  $\cdots$

  $h^{k+1}=(a^0,a^1,\dots,a^k)$      history after stage k

- If the game has a finite number $(K+1)$ of stages, then it is a finite horizon game.

- Let $H^k=\{h^k\}$ be the set of all possible stage-$k$ histories.

- **Terminal histories ($Z$)**: $Z = H^{K+1}$ is the set of all possible terminal histories (corresponding to the leaf nodes of the game tree).

- **All histories ($H$)**: $H = \bigcup_{k=0}^{K+1} H^k$ is the set of all possible histories (from the initial history $h^0$ through the terminal histories $Z$).

**Pure strategies** for player $i$ are defined as a contingency plan for every possible non-terminal history $h^k$.

- Let $S_i(H^k)=\bigcup_{h^k\in H^k} S_i(h^k)$ be the set of actions available to player $i$ at stage $k$.
- Let $s_i^k: H^k \rightarrow S_i(H^k)$ such that $s_i^k(h^k) \in S_i(h^k)$.
- Then the pure strategy of player $i$ is the sequence of mappings $s_i=\{s_i^k\}_{k=0}^K$.
- Observe that the path of strategy profile $s$ will be $a^0=s^0(h^0)$, $a^1=s^1(h^1)=s^1(a^0)$, $a^2=s^2(h^2)=s^2(a^0,a^1)$, and so on.

**Payoff** of player $i$ is represented by $u_i: Z \rightarrow \mathbb{R}$ (i.e., $u_i: H^{K+1} \rightarrow \mathbb{R}$).

### Conversion from extensive to normal form

***Example:***

![image-extensive1](/images/posts/image-extensive1.png)

![image-extensive2](/images/posts/image-extensive2.png)

We can find the Nash equilibria: (In,A), (Out,F).

However, the player "Entrant" chooses "In" and would always get the higher reward if the player "Incumbent" is rational enough to choose A. That means (Out,F) is sustained by a **noncredible** threat of the monopolist.

To solve that problem, we will introduce subgame perfect equilibrium.

### Kuhn's Theorem

**In every finite extensive-form game with perfect recall (including perfect-information games as a special case), every mixed strategy is realization-equivalent — and therefore payoff-equivalent — to a behavioral strategy (and vice versa).**

### Subgame Perfect (Nash) Equilibrium

It is an equilibrium notion for extensive form games.

- It requires each player's strategy to be "optimal" not only at the start but also after every history.
- For finite horizon games, found by **backward induction（逆向归纳法）**.

### Backward Induction

When we know what will happen at each of a node's children, we can decide the best action for the player who is moving at that node.

If multiple actions yield the same highest payoff (a tie), breaking ties differently can lead to different subgame perfect equilibria.

![image-extensive3](/images/posts/image-extensive3.png)
