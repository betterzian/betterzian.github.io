---
title: "Pure Strategy and Mixed Strategy（纯策略与混合策略）"
date: 2024-10-01
description: "Notes on strategic-form games, dominant strategies, pure and mixed Nash equilibria, and coordination games."
category: "理论基础"
subcategory: "博弈论"
series: "Game Theory"
lang: "en"
tags:
  - "Nash Equilibrium"
  - "Dominant Strategy"
  - "Mixed Strategy"
---

> **Overview**: Foundations of strategic-form (normal-form) games—rationality assumptions, dominant strategies (Prisoner's Dilemma), best responses, pure-strategy Nash equilibrium and coordination games, mixed-strategy Nash equilibrium (Matching Pennies & Nash's Existence Theorem), and the Cournot oligopoly application.

---

## 1. Foundations of Strategic-Form Games

Game theory studies situations in which multiple interacting participants affect one another's outcomes. Classical non-cooperative game theory begins with three standard assumptions:

- A player's payoff captures all relevant rewards;
- Players know all possible strategies and payoffs of other players (common knowledge—not always true in practice);
- Players are **rational**: each tries to maximize their own payoff and succeeds in selecting an optimal strategy.

---

## 2. Pure Strategy（纯策略）

### 1. Dominant Strategies (Prisoner's Dilemma)

In the **Prisoner's Dilemma**:
- If neither confesses, both receive a 1-year sentence;
- If one confesses, the other gets 10 years (and the confessor goes free);
- If both confess, each gets 4 years.

![image-pure1](/images/posts/image-pure1.png)

- Each player has a **strictly dominant strategy** (**confess**): no matter what the partner does, confessing strictly dominates not confessing—even though both would be better off if neither confessed.

**Formal best-response definitions** (player 1 plays $S$, player 2 plays $T$, payoff to player $i$ is $P_i(S, T)$):
- $S$ is a **best response** to $T$ for player 1 if $P_1(S, T) \ge P_1(S', T)$ for all strategies $S'$ of player 1.
- $S$ is a **strict best response** to $T$ if $P_1(S, T) > P_1(S', T)$ for all $S' \neq S$.

### 2. Games Without Dominant Strategies

![image-pure2](/images/posts/image-pure2.png)

In the matrix above, player 1's best response to player 2's `A`, `B`, or `C` is `A`, `B`, or `C`, respectively—no single strategy dominates across all columns.

### 3. Nash Equilibrium（纳什均衡）

A strategy pair $(S, T)$ is a **Nash equilibrium** if $S$ is a best response to $T$ and $T$ is a best response to $S$:
- No player can gain by **unilaterally** deviating to an alternative strategy;
- A Nash equilibrium is not guaranteed to be unique in general; many games admit multiple equilibria.

### 4. Coordination Games & General $n$-Player Normal Form

In a **coordination game（协调博弈）**, players obtain higher payoffs when coordinating on compatible actions (payoffs need not be identical—e.g., in *Battle of the Sexes*, both prefer to coordinate yet each prefers a different coordinated outcome).

![image-coordination](/images/posts/image-coordination.png)

Both `(PowerPoint, PowerPoint)` and `(Keynote, Keynote)` are Nash equilibria, illustrating **multiple Nash equilibria**.

**General $n$-player normal-form game** $G = \{S_1, \dots, S_n;\, u_1, \dots, u_n\}$:
- **Players**: indexed by $i \in \{1, \dots, n\}$;
- **Strategy spaces**: $S_i$ for each player $i$, with joint strategy profile $(s_1, \dots, s_n)$;
- **Utilities**: $u_i(s_1, \dots, s_n)$ for each player $i$.

A dominant strategy $s_i'$ satisfies:

$$
u_i(s_1, \dots, s_{i-1}, s_i', \dots, s_n) \ge u_i(s_1, \dots, s_{i-1}, s_i'', \dots, s_n)
$$

A strategy profile $(s_1^*, \dots, s_n^*)$ is a **Nash equilibrium** if for every player $i$:

$$
s_i^* \in \arg\max_{a \in S_i} u_i(s_1^*, \dots, s_{i-1}^*, a, s_{i+1}^*, \dots, s_n^*) = \arg\max_{a \in S_i} u_i(a, s_{-i}^*)
$$

---

## 3. Mixed Strategies（混合策略）

Consider a two-player **zero-sum** game (Matching Pennies) with **no pure-strategy Nash equilibrium** (see also [Zero-Sum Games](../zero-sum-games/)):

![image-mixed1](/images/posts/image-mixed1.png)

Instead of picking `H` or `T` deterministically, each player randomizes over actions, so payoffs become **expected values**.

Suppose player 2 plays `H` with probability $q$ and `T` with probability $1 - q$:
- If player 1 plays `H`: expected payoff is $(-1)q + (+1)(1 - q) = 1 - 2q$;
- If player 1 plays `T`: expected payoff is $(+1)q + (-1)(1 - q) = 2q - 1$.

If $1 - 2q \neq 2q - 1$, player 1 has a unique pure best response to $q$, which cannot form an equilibrium since player 2 would then have a profitable deviation. Thus any mixed-strategy Nash equilibrium requires indifference: $1 - 2q = 2q - 1 \implies q = 0.5$.

### Formal Mixed-Strategy Nash Equilibrium & Nash's Theorem

- **Mixed-strategy Nash equilibrium**: A profile of probability distributions such that each player's distribution is a best response to the others'.
- **Nash's Theorem**: Every **finite** game (finitely many players, each with finitely many pure strategies) has at least one mixed-strategy Nash equilibrium.
- **Measure-theoretic notation**: Let $\Sigma_i$ be the set of probability measures over $S_i$, $\sigma_i \in \Sigma_i$ player $i$'s mixed strategy, $\sigma \in \Sigma = \prod_{i \in I} \Sigma_i$, and $\sigma_{-i} \in \Sigma_{-i} = \prod_{j \neq i} \Sigma_j$. Under expected utility theory:

$$
u_i(\sigma) = \int_S u_i(s)\, d\sigma(s)
$$

---

## 4. Application: Cournot Model of Oligopoly (Duopoly when $n = 2$)

*(Also archived as a dedicated note with extended links to potential games in [Cournot Model of Oligopoly / Duopoly](../cournot-model-of-duopoly/).)*

- $n$ ISPs choose bandwidth outputs $q_i \ge 0$ at increasing cost $C_i(q_i)$ and face a single decreasing market price $P(Q)$ where $Q = \sum_{j=1}^n q_j$.
- Profit (utility) for ISP $i$:

$$
F_i(q_1, \dots, q_n) = q_i P(q_1 + \dots + q_n) - C_i(q_i)
$$

- **Equilibrium & corner-solution caveat**: Maximizing $F_i(q_i, q_{-i})$ over $q_i \ge 0$ via $\frac{\partial F_i}{\partial q_i} = 0$ requires verifying differentiability, an interior optimum ($q_i > 0$), and concavity/second-order sufficiency, because a corner solution $q_i = 0$ can be optimal.
  - *Counterexample*: With $P(Q) = \max(1 - Q, 0)$, $C_i(q_i) = 2 q_i$, and all other firms at $0$, any $q_i > 0$ incurs a strict loss; the unique optimum is $q_i^* = 0$ (right derivative $-1 < 0$).

---

## Quick Self-Check

1. **What defines a Nash equilibrium in one sentence?** A strategy profile in which every player's chosen strategy is a best response to the strategies of all other players, so no player can improve payoff by unilaterally deviating.
2. **Why does Matching Pennies require indifference ($1 - 2q = 2q - 1$) at its mixed equilibrium?** If one pure action yielded a strictly higher expected payoff, the opponent would know player 1's deterministic best response and deviate profitably to exploit it.
3. **What conditions does Nash's Existence Theorem require?** A finite number of players, each with a finite set of pure strategies—guaranteeing at least one mixed-strategy Nash equilibrium.
