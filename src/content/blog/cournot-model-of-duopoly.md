---
title: "Cournot Model of Oligopoly / Duopoly（古诺寡头模型）"
date: 2024-10-01
description: "Study notes on the n-firm Cournot oligopoly competition model (duopoly when n=2), profit maximization conditions, and corner-solution caveats."
series: "Game Theory"
lang: "en"
tags:
  - "Game Theory"
  - "Economics"
---

including: Cournot Model of Oligopoly (Duopoly when $n=2$)

Cournot Model of Oligopoly（古诺寡头模型）
======

*(Note: A **duopoly** has $n=2$ firms; the general formulation below with $n$ firms is the **Cournot oligopoly** model.)*

***Example:*** 

- $n$ ISPs offer their service (bandwidth) to customers.

- The cost to ISP $i$ of producing $q_i \ge 0$ units of bandwidth is $C_i(q_i)$, where $C_i$ is an increasing function.
- The bandwidth is sold at a single price $P(Q)$ where $Q = \sum_{j=1}^n q_j$ is the total output and $P$ is a decreasing function unless it is already zero.
- If the output of each ISP $i$ is $q_i$, then the price is $P(q_1+\dots+q_n)$, so the revenue of ISP $i$ is $q_i P(q_1+\dots+q_n)$.
- Thus ISP $i$'s profit, equal to its revenue minus its cost, is
  $$F_i(q_1,\dots,q_n)=q_iP(q_1+\dots+q_n)-C_i(q_i)$$
- The ISP Game:
  - Players: the $n$ ISPs.
  - Actions: player $i$'s action is its own non-negative output $q_i \ge 0$ (while $(q_1,\dots,q_n)$ is the joint action profile of all players).
  - Utilities: ISPs' preferences are represented by their profits $F_1,\dots,F_n$.

***Solving for equilibrium:***

Every ISP $i$ seeks to maximize $F_i(q_i, q_{-i})$ over $q_i \ge 0$. Solving via the first-order condition $\frac{\partial F_i}{\partial q_i}=0$ requires verifying differentiability, an interior optimum ($q_i > 0$), and optimality (e.g., concavity / second-order conditions), because a zero-output corner solution $q_i = 0$ can also be optimal.

*Corner-solution counterexample:* Let $P(Q) = \max(1 - Q, 0)$ and $C_i(q_i) = 2q_i$ with all other firms producing $0$. This satisfies the monotonicity assumptions above, yet any positive output $q_i > 0$ results in a strict loss; the unique optimal output is $q_i^* = 0$, where the right derivative of profit at $0$ is $-1 < 0$.
