# vignette-mcmc-air-quality

Markov Chain Monte Carlo methods for sampling and estimation of complex distributions. We provide an example application of the No-U-Turn Sampler (NUTS) algorithm, which is an extension of Hamiltonian Monte Carlo, to estimate a Bayesian hierarchical model's joint distribution. We analyze the Beijing Multi-Site Air Quality Data available in the UCI Machine Learning Repository.

*Useful links and References*

[1] M. Betancourt, “A Conceptual Introduction to Hamiltonian Monte Carlo,” arXiv.org. Accessed: Dec. 01, 2026. [Online]. Available: https://arxiv.org/abs/1701.02434v2. Review paper that explains the conceptual foundations of HMC and NUTS. Explains intuition, behavior, and mechanics for optimal implementation.

[2] “pstat197/vignette-montecarlo: Intro to Monte Carlo methods with examples, code, and visualizations.” Accessed: Dec. 01, 2026. [Online]. Available: https://github.com/pstat197/vignette-montecarlo. Past cohort's introductory vignette on Monte Carlo and MCMC Gibbs sampling method.

[3] “Stan,” Stan. Accessed: Dec. 01, 2026. [Online]. Available: https://mc-stan.org/. Official website for Stan, software for Bayesian data analysis. Developed the core Bayesian packages used in our R code analysis: `cmdstanr`, `brms`, `bayesplot`, and `posterior`. Useful documentation is provided below.

[4] “MCMC Sampling,” Stan Docs. Accessed: Dec. 01, 2026. [Online]. Available: https://mc-stan.org/docs/reference-manual/mcmc.html. Useful Stan documentation describing the Hamiltonian Monte Carlo algorithm and the HMC-NUTS variant used in their software.

[5] “How to Diagnose and Resolve Convergence Problems,” Stan. Accessed: Nov. 28, 2026. [Online]. Available: https://mc-stan.org/learn-stan/diagnostics-warnings.html. Stan documentation for convergence diagnostic issues.

[6] SISL, Markov Chain Monte Carlo Explained in 10 Minutes, (Sep. 28, 2025). Accessed: Dec. 01, 2026. [Online Video]. Available: https://www.youtube.com/watch?v=3qodjHRUxAo. Helpful introductory video on MCMC sampling.

[7] StringsandTheory, Sampling is secretly a physics problem, (Jul. 28, 2026). Accessed: Dec. 01, 2026. [Online Video]. Available: https://www.youtube.com/watch?v=Wjmgq7AW_l8. Helpful video on HMC sampling.

[8] “What is Monte Carlo Simulation?,” GeeksforGeeks. Accessed: Dec. 01, 2026. [Online]. Available: https://www.geeksforgeeks.org/artificial-intelligence/what-is-monte-carlo-simulation/. Brief article overviewing Monte Carlo simulation and simple applications.

[9] “Markov chain Monte Carlo (MCMC),” GeeksforGeeks. Accessed: Dec. 01, 2026. [Online]. Available: https://www.geeksforgeeks.org/artificial-intelligence/markov-chain-monte-carlo-mcmc/. Brief article overviewing how MCMC works.
