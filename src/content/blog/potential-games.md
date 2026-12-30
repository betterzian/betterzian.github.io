---
title: "Potential Games（势博弈）"
date: 2024-10-01
description: "Formal definitions and properties of ordinal/exact potential games and their relationship with congestion games."
category: "理论基础"
subcategory: "博弈论"
series: "Game Theory"
lang: "en"
tags:
  - "Potential Function"
  - "Congestion Games"
  - "Nash Equilibrium"
---

> **Overview**: Introduction to potential games via Cournot competition, formal definitions of ordinal, weighted ($\omega$-), and exact potential functions, finite-improvement-path / 4-cycle characterizations, and Monderer–Shapley's theorem linking congestion games to exact potential games.

---

## 1. Motivation via Cournot Competition

Starting from [Cournot Competition](../cournot-model-of-duopoly/):

- Player $i$'s payoff is $u_i(q_i, q_{-i}) = q_i \bigl(P(Q) - c\bigr)$.
- Define the scalar function:

$$
\Phi(q_1, \dots, q_I) = \left(\prod_{i=1}^I q_i\right)\bigl(P(Q) - c\bigr)
$$

- For every firm $i$ and all $q_{-i} > 0$, $u_i(q_i, q_{-i}) - u_i(q_i', q_{-i}) > 0$ if and only if $\Phi(q_i, q_{-i}) - \Phi(q_i', q_{-i}) > 0$, for all $q_i, q_i' > 0$.

Such a function $\Phi$ is an **ordinal potential**, and a game admitting one is an **ordinal potential game**. A positive strategy profile $q = (q_i, q_{-i})$ is a pure-strategy Nash equilibrium if and only if for every $i$, $\Phi(q_i, q_{-i}) \ge \Phi(q_i', q_{-i})$ for all $q_i' > 0$.

In general, a strategic-form game is a **potential game** if there exists a **potential function** $\Phi : S \to \mathbb{R}$ capturing every player's unilateral payoff deviations.

---

## 2. Formal Definitions and Characterization

Let $G = \langle I, (S_i), (u_i) \rangle$ be a strategic-form game.

### 1. Ordinal, Weighted, and Exact Potential Functions

- **Ordinal potential function**: $\Phi : S \to \mathbb{R}$ such that for every $i \in I$, all $s_{-i} \in S_{-i}$, and all $x, z \in S_i$:
  $$
  u_i(x, s_{-i}) - u_i(z, s_{-i}) > 0 \iff \Phi(x, s_{-i}) - \Phi(z, s_{-i}) > 0
  $$
- **Weighted ($\omega$-)potential function**: Given positive weights $\omega = (\omega_i)_{i \in I}$, $\Phi : S \to \mathbb{R}$ satisfies:
  $$
  u_i(x, s_{-i}) - u_i(z, s_{-i}) = \omega_i \bigl[\Phi(x, s_{-i}) - \Phi(z, s_{-i})\bigr]
  $$
- **Exact potential function**: Special case $\omega_i = 1$ for all $i$:
  $$
  u_i(x, s_{-i}) - u_i(z, s_{-i}) = \Phi(x, s_{-i}) - \Phi(z, s_{-i})
  $$

**Existence Theorem**: **Every finite ordinal potential game has at least one pure-strategy Nash equilibrium.**

### 2. Improvement Paths and the 4-Cycle Criterion

- An **improvement path** is a sequence $(s^0, s^1, \dots)$ where consecutive profiles $s^k, s^{k+1}$ differ only in player $i^k$'s coordinate and $u_{i^k}(s^k) < u_{i^k}(s^{k+1})$.
- For a finite path $\gamma = (s^0, \dots, s^N)$, define the cumulative deviation gain:
  $$
  I(\gamma) = \sum_{i=1}^N \bigl(u_{m_i}(s^i) - u_{m_i}(s^{i-1})\bigr)
  $$
  where $m_i$ is the player changing strategy at step $i$.
- A path $\gamma = (s^0, \dots, s^N)$ is **closed** if $s^0 = s^N$, and **simple closed** if additionally $s^l \neq s^k$ for all $0 \le l \neq k \le N - 1$.

**Characterization Theorem**: A game $G$ is an **exact potential game** if and only if $I(\gamma) = 0$ for all simple closed paths $\gamma$; moreover, it is sufficient to check simple closed paths of **length 4**.

---

## 3. Congestion Games

![image-potential1](/images/posts/image-potential1.png)

### 1. Formal Model

A **congestion model** is $C = \langle I, M, (S_i)_{i \in I}, (c^j)_{j \in M} \rangle$, where:
- $I = \{1, 2, \dots, n\}$ is the set of players;
- $M = \{1, 2, \dots, m\}$ is the set of resources;
- $S_i$ is the set of resource subsets (e.g., network links) available to player $i$, with strategy $s_i \in S_i$;
- $c^j(k)$ is the benefit (negative cost) received by each user of resource $j$ when $k$ players share it.

The induced **congestion game** $\langle I, (S_i), (u_i) \rangle$ assigns each player utility:

$$
u_i(s_i, s_{-i}) = \sum_{j \in s_i} c^j(k_j)
$$

where $k_j$ is the number of users of resource $j$ under profile $s$.

### 2. Core Equivalence Theorem

**Every congestion game is a potential game and therefore possesses at least one pure-strategy Nash equilibrium.**

---

## 4. References

1. [Monderer, D. and Shapley, L.S., 1996. Potential games. *Games and Economic Behavior*, *14*(1), pp. 124–143.](https://www.sciencedirect.com/science/article/abs/pii/S0899825696900445)
2. [MIT 6.254 Lecture 8 Slides (Game Theory with Engineering Applications)](https://ocw.mit.edu/courses/6-254-game-theory-with-engineering-applications-spring-2010/71ac60209197560c1c3f3a5520bf8489_MIT6_254S10_lec08.pdf)

---

## Quick Self-Check

1. **How do ordinal, weighted, and exact potential functions differ?** Ordinal preserves only the sign of unilateral payoff changes, weighted scales them by player-specific constants $\omega_i > 0$, and exact matches them identically ($\omega_i = 1$).
2. **How can you test whether a game is an exact potential game without guessing $\Phi$?** Check whether the cumulative payoff change $I(\gamma) = 0$ along every simple closed path of length 4.
3. **Why is every finite congestion game guaranteed to have a pure-strategy Nash equilibrium?** Every congestion game admits a potential function, and every finite ordinal potential game has at least one pure-strategy Nash equilibrium.
