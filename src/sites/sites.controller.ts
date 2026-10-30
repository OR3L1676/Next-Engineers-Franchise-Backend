import { Controller, Get, Param, Res } from '@nestjs/common';
import type { Response } from 'express';
import { showExampleData } from './examples';
import { SitesService } from './sites.service';

// Site data changes rarely; let browsers and CDNs cache it for 5 minutes.
// Set only on success, so a 404 for a just-launched franchise isn't cached.
const cacheOnSuccess = async <T>(res: Response, data: Promise<T>) => {
  const result = await data;
  res.setHeader('Cache-Control', 'public, max-age=300');
  // Tells the frontend's build snapshot not to save this response
  if (showExampleData()) res.setHeader('X-Example-Data', 'shown');
  return result;
};

@Controller('sites')
export class SitesController {
  constructor(private readonly sitesService: SitesService) {}

  @Get()
  getGlobalSite(@Res({ passthrough: true }) res: Response) {
    return cacheOnSuccess(res, this.sitesService.getGlobalSite());
  }

  @Get(':country')
  getCountrySite(
    @Param('country') country: string,
    @Res({ passthrough: true }) res: Response,
  ) {
    return cacheOnSuccess(res, this.sitesService.getCountrySite(country));
  }

  @Get(':country/:franchise')
  getFranchiseSite(
    @Param('country') country: string,
    @Param('franchise') franchise: string,
    @Res({ passthrough: true }) res: Response,
  ) {
    return cacheOnSuccess(
      res,
      this.sitesService.getFranchiseSite(country, franchise),
    );
  }
}
